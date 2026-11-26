import {
  ErrorCode,
  isSameOrDescendant,
  LANGUAGES,
  PROJECT_LIMITS,
  WEB_TEMPLATES,
  type CreateNodeSchema,
  type CreateProjectSchema,
  type LanguageId,
  type ProjectLanguage,
  type MoveNodeSchema,
  type ProjectDetail,
  type ProjectSummary,
  type SaveFileSchema,
  type UpdateProjectSchema,
} from "@codefrnd/shared";
import type { z } from "zod";
import { Prisma, type Workspace } from "../../generated/prisma/client";
import { AppError } from "../../lib/errors";
import { prisma } from "../../lib/prisma";

const toSummary = (project: Workspace): ProjectSummary => ({
  id: project.id,
  name: project.name,
  language: project.language as ProjectLanguage,
  createdAt: project.createdAt.toISOString(),
  updatedAt: project.updatedAt.toISOString(),
});

async function ownedProject(
  userId: string,
  projectId: string,
  db: Prisma.TransactionClient = prisma,
) {
  const project = await db.workspace.findFirst({ where: { id: projectId, ownerId: userId } });
  if (!project) throw new AppError(ErrorCode.NotFound, "Project not found");
  return project;
}

const touch = (db: Prisma.TransactionClient, projectId: string) =>
  db.workspace.update({ where: { id: projectId }, data: { updatedAt: new Date() } });

// A path is taken if a node exists there, files exist under it (folders are implied by paths),
// or one of its ancestors is a file ("main.py/x").
async function assertPathFree(db: Prisma.TransactionClient, projectId: string, path: string) {
  const segments = path.split("/");
  const ancestors = segments.slice(0, -1).map((_, i) => segments.slice(0, i + 1).join("/"));
  const clash = await db.fileNode.findFirst({
    where: {
      workspaceId: projectId,
      OR: [
        { path },
        { path: { startsWith: `${path}/` } },
        { path: { in: ancestors }, type: "FILE" },
      ],
    },
  });
  if (clash) {
    throw new AppError(
      ErrorCode.Conflict,
      ancestors.includes(clash.path)
        ? `"${clash.path}" is a file, not a folder`
        : `"${path}" already exists`,
    );
  }
}

async function assertFileCapacity(db: Prisma.TransactionClient, projectId: string) {
  const count = await db.fileNode.count({ where: { workspaceId: projectId } });
  if (count >= PROJECT_LIMITS.maxFiles) {
    throw new AppError(
      ErrorCode.Conflict,
      `A project can have at most ${PROJECT_LIMITS.maxFiles} files`,
    );
  }
}

export async function listProjects(userId: string): Promise<ProjectSummary[]> {
  const projects = await prisma.workspace.findMany({
    where: { ownerId: userId, kind: "PROJECT" },
    orderBy: { updatedAt: "desc" },
  });
  return projects.map(toSummary);
}

export async function createProject(
  userId: string,
  { name, language, template }: z.output<typeof CreateProjectSchema>,
): Promise<ProjectSummary> {
  const count = await prisma.workspace.count({ where: { ownerId: userId, kind: "PROJECT" } });
  if (count >= PROJECT_LIMITS.maxProjects) {
    throw new AppError(
      ErrorCode.Conflict,
      `You can have up to ${PROJECT_LIMITS.maxProjects} projects`,
    );
  }

  const starter =
    language === "web"
      ? WEB_TEMPLATES[template ?? "vanilla"]
      : {
          entryPath: LANGUAGES[language].entryFile,
          files: [{ path: LANGUAGES[language].entryFile, content: LANGUAGES[language].template }],
        };
  const project = await prisma.workspace.create({
    data: {
      ownerId: userId,
      name,
      language,
      entryPath: starter.entryPath,
      nodes: {
        create: starter.files.map((file) => ({
          path: file.path,
          type: "FILE" as const,
          size: Buffer.byteLength(file.content),
          content: { create: { data: file.content } },
        })),
      },
    },
  });
  return toSummary(project);
}

export async function getProject(userId: string, projectId: string): Promise<ProjectDetail> {
  const project = await ownedProject(userId, projectId);
  const nodes = await prisma.fileNode.findMany({
    where: { workspaceId: projectId },
    include: { content: true },
    orderBy: { path: "asc" },
  });
  return {
    ...toSummary(project),
    entryPath: project.entryPath,
    files: nodes.map((node) => ({
      path: node.path,
      type: node.type,
      content: node.type === "FILE" ? (node.content?.data ?? "") : null,
    })),
  };
}

export async function updateProject(
  userId: string,
  projectId: string,
  input: z.output<typeof UpdateProjectSchema>,
): Promise<ProjectSummary> {
  await ownedProject(userId, projectId);
  if (input.entryPath) {
    const entry = await prisma.fileNode.findUnique({
      where: { workspaceId_path: { workspaceId: projectId, path: input.entryPath } },
    });
    if (entry?.type !== "FILE")
      throw new AppError(ErrorCode.BadRequest, "Entry must be an existing file");
  }
  const project = await prisma.workspace.update({ where: { id: projectId }, data: input });
  return toSummary(project);
}

export async function deleteProject(userId: string, projectId: string) {
  await ownedProject(userId, projectId);
  await prisma.workspace.delete({ where: { id: projectId } });
}

export async function saveFile(
  userId: string,
  projectId: string,
  { path, content }: z.output<typeof SaveFileSchema>,
) {
  const size = Buffer.byteLength(content);
  await prisma.$transaction(async (tx) => {
    await ownedProject(userId, projectId, tx);
    const node = await tx.fileNode.findUnique({
      where: { workspaceId_path: { workspaceId: projectId, path } },
    });

    if (node) {
      if (node.type !== "FILE") throw new AppError(ErrorCode.Conflict, `"${path}" is a folder`);
      await tx.fileNode.update({
        where: { id: node.id },
        data: {
          size,
          content: { upsert: { create: { data: content }, update: { data: content } } },
        },
      });
    } else {
      await assertFileCapacity(tx, projectId);
      await assertPathFree(tx, projectId, path);
      await tx.fileNode.create({
        data: {
          workspaceId: projectId,
          path,
          type: "FILE",
          size,
          content: { create: { data: content } },
        },
      });
    }
    await touch(tx, projectId);
  });
}

export async function createNode(
  userId: string,
  projectId: string,
  { path, type }: z.output<typeof CreateNodeSchema>,
) {
  await prisma.$transaction(async (tx) => {
    await ownedProject(userId, projectId, tx);
    await assertFileCapacity(tx, projectId);
    await assertPathFree(tx, projectId, path);
    await tx.fileNode.create({
      data: {
        workspaceId: projectId,
        path,
        type,
        ...(type === "FILE" && { content: { create: { data: "" } } }),
      },
    });
    await touch(tx, projectId);
  });
}

export async function moveNode(
  userId: string,
  projectId: string,
  { path, newPath }: z.output<typeof MoveNodeSchema>,
) {
  if (path === newPath) return;
  if (isSameOrDescendant(newPath, path)) {
    throw new AppError(ErrorCode.BadRequest, "Can't move a folder into itself");
  }

  await prisma.$transaction(async (tx) => {
    const project = await ownedProject(userId, projectId, tx);
    const nodes = await tx.fileNode.findMany({
      where: { workspaceId: projectId, OR: [{ path }, { path: { startsWith: `${path}/` } }] },
    });
    if (nodes.length === 0) throw new AppError(ErrorCode.NotFound, `"${path}" not found`);
    await assertPathFree(tx, projectId, newPath);

    const rename = (p: string) => newPath + p.slice(path.length);
    for (const node of nodes) {
      await tx.fileNode.update({ where: { id: node.id }, data: { path: rename(node.path) } });
    }
    if (isSameOrDescendant(project.entryPath, path)) {
      await tx.workspace.update({
        where: { id: projectId },
        data: { entryPath: rename(project.entryPath) },
      });
    } else {
      await touch(tx, projectId);
    }
  });
}

export async function deleteNode(userId: string, projectId: string, path: string) {
  await prisma.$transaction(async (tx) => {
    await ownedProject(userId, projectId, tx);
    const { count } = await tx.fileNode.deleteMany({
      where: { workspaceId: projectId, OR: [{ path }, { path: { startsWith: `${path}/` } }] },
    });
    if (count === 0) throw new AppError(ErrorCode.NotFound, `"${path}" not found`);
    await touch(tx, projectId);
  });
}

interface PracticeWorkspace {
  ownerId: string;
  problemId: string;
  name: string;
  language: LanguageId;
  entryPath: string;
  files: { path: string; content: string }[];
}

/**
 * A learner's code for a problem in one language, made from the starter files the first time
 * they change it. It is saved like any project file afterwards.
 */
export async function ensurePracticeWorkspace(workspace: PracticeWorkspace): Promise<string> {
  const { ownerId, problemId, language } = workspace;
  const key = { ownerId_problemId_language: { ownerId, problemId, language } };
  const existing = await prisma.workspace.findUnique({ where: key, select: { id: true } });
  if (existing) return existing.id;
  try {
    const created = await prisma.workspace.create({
      data: {
        ownerId,
        problemId,
        language,
        kind: "PRACTICE",
        name: workspace.name,
        entryPath: workspace.entryPath,
        nodes: {
          create: workspace.files.map((file) => ({
            path: file.path,
            type: "FILE" as const,
            size: Buffer.byteLength(file.content),
            content: { create: { data: file.content } },
          })),
        },
      },
      select: { id: true },
    });
    return created.id;
  } catch (err) {
    // Two tabs started the same draft at once.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return (await prisma.workspace.findUniqueOrThrow({ where: key, select: { id: true } })).id;
    }
    throw err;
  }
}

export async function listPracticeWorkspaces(ownerId: string, problemId: string) {
  const workspaces = await prisma.workspace.findMany({
    where: { ownerId, problemId, kind: "PRACTICE" },
    select: {
      id: true,
      language: true,
      nodes: { where: { type: "FILE" }, select: { path: true, content: true } },
    },
  });
  return workspaces.map((workspace) => ({
    language: workspace.language as LanguageId,
    workspaceId: workspace.id,
    files: workspace.nodes.map((node) => ({
      path: node.path,
      content: node.content?.data ?? "",
    })),
  }));
}
