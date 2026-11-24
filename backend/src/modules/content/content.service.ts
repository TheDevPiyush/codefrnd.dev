import {
  ErrorCode,
  type ContentAuthor,
  type ContentProblem,
  type ContentProblemsQuerySchema,
  type ContentProblemSummary,
  type ContentRevisionSummary,
  type ContentStatus,
  type LanguageId,
  type Page,
  type ProblemInput,
  type ProblemPatchSchema,
  type ValidationReport,
} from "@codefrnd/shared";
import type { z } from "zod";
import { Prisma } from "../../generated/prisma/client";
import { actorColumns, type Actor } from "../../lib/actor";
import { recordAudit } from "../../lib/audit";
import { invalidate } from "../../lib/cache";
import { AppError, notFound } from "../../lib/errors";
import { logger } from "../../lib/logger";
import { prisma } from "../../lib/prisma";
import { problemViewCacheKey } from "../practice/practice.service";
import { assertCanChangeStatus, assertCanEdit } from "./content.policy";
import { startValidation } from "./content.validation";

const PAGE_SIZE = 25;

const upper = <T extends string>(value: T) => value.toUpperCase() as Uppercase<T>;
const lower = <T extends string>(value: T) => value.toLowerCase() as Lowercase<T>;

const authorSelect = {
  createdBy: { select: { id: true, username: true } },
  integration: { select: { id: true, name: true } },
} satisfies Prisma.ProblemInclude;

const problemInclude = {
  ...authorSelect,
  reviewedBy: { select: { id: true, username: true } },
  languages: { orderBy: { language: "asc" } },
  tests: { orderBy: { position: "asc" } },
} satisfies Prisma.ProblemInclude;

type ProblemRow = Prisma.ProblemGetPayload<{ include: typeof problemInclude }>;
type ProblemFiles = ProblemInput["languages"][number]["starterFiles"];

function authorOf(row: {
  createdBy: { id: string; username: string } | null;
  integration: { id: string; name: string } | null;
}): ContentAuthor | null {
  if (row.integration) return { kind: "integration", ...row.integration };
  if (row.createdBy) return { kind: "user", ...row.createdBy };
  return null;
}

/**
 * One canonical form of a problem's content: defaults filled in, languages in a fixed order.
 * Stored rows and incoming input both go through it, so they can be compared.
 */
function normalize(input: ProblemInput): ProblemInput {
  return {
    kind: input.kind,
    title: input.title,
    statement: input.statement,
    difficulty: input.difficulty,
    tags: input.tags ?? [],
    hints: input.hints ?? [],
    compare: input.compare ?? "exact",
    timeLimitMs: input.timeLimitMs ?? null,
    memoryMb: input.memoryMb ?? null,
    setupSql: input.setupSql ?? null,
    languages: input.languages
      .map(({ language, entryPath, starterFiles, solutionFiles }) => ({
        language,
        entryPath,
        starterFiles: starterFiles.map(({ path, content }) => ({ path, content })),
        solutionFiles: solutionFiles.map(({ path, content }) => ({ path, content })),
      }))
      .sort((a, b) => a.language.localeCompare(b.language)),
    tests: input.tests.map((test) => ({
      input: test.input,
      ...(test.expected !== undefined && { expected: test.expected }),
      sample: test.sample ?? false,
      ...(test.explanation && { explanation: test.explanation }),
    })),
  };
}

function inputOf(row: ProblemRow): ProblemInput {
  return normalize({
    kind: lower(row.kind),
    title: row.title,
    statement: row.statement,
    difficulty: lower(row.difficulty),
    tags: row.tags,
    hints: row.hints,
    compare: lower(row.compare),
    timeLimitMs: row.timeLimitMs,
    memoryMb: row.memoryMb,
    setupSql: row.setupSql,
    languages: row.languages.map((lang) => ({
      language: lang.language as LanguageId,
      entryPath: lang.entryPath,
      starterFiles: lang.starterFiles as ProblemFiles,
      solutionFiles: lang.solutionFiles as ProblemFiles,
    })),
    tests: row.tests.map((test) => ({
      input: test.input,
      ...(test.expected !== null && { expected: test.expected }),
      sample: test.isSample,
      ...(test.explanation && { explanation: test.explanation }),
    })),
  });
}

/** Everything that decides a verdict. When it changes, the problem gets a new version and is validated again. */
function gradingKey(input: ProblemInput): string {
  return JSON.stringify([
    input.compare,
    input.timeLimitMs,
    input.memoryMb,
    input.setupSql,
    input.languages.map((l) => [l.language, l.entryPath, l.solutionFiles]),
    input.tests.map((t) => [t.input, t.expected ?? null]),
  ]);
}

function toSummary(
  row: Prisma.ProblemGetPayload<{ include: typeof authorSelect }>,
): ContentProblemSummary {
  return {
    id: row.id,
    slug: row.slug,
    kind: lower(row.kind),
    title: row.title,
    difficulty: lower(row.difficulty),
    status: lower(row.status),
    validation: lower(row.validation),
    source: lower(row.source),
    version: row.version,
    author: authorOf(row),
    deletedAt: row.deletedAt?.toISOString() ?? null,
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toContentProblem(row: ProblemRow): ContentProblem {
  return {
    ...toSummary(row),
    input: inputOf(row),
    validationReport: row.validationReport as ValidationReport | null,
    reviewedBy: row.reviewedBy,
    reviewedAt: row.reviewedAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}

/** Every change leaves a revision (the undo) and an audit entry, in the same transaction. */
async function recordChange(
  tx: Prisma.TransactionClient,
  actor: Actor,
  row: ProblemRow,
  action: string,
  metadata: Prisma.InputJsonObject = {},
) {
  await tx.contentRevision.create({
    data: {
      entityType: "problem",
      entityId: row.id,
      action,
      snapshot: { slug: row.slug, status: lower(row.status), input: inputOf(row) },
      ...actorColumns(actor),
    },
  });
  await recordAudit(
    {
      ...actorColumns(actor),
      action: `problem.${action}`,
      targetType: "problem",
      targetId: row.id,
      metadata: { slug: row.slug, version: row.version, ...metadata },
    },
    tx,
  );
}

async function findProblem(where: Prisma.ProblemWhereUniqueInput): Promise<ProblemRow> {
  const row = await prisma.problem.findUnique({ where, include: problemInclude });
  if (!row) throw notFound("Problem");
  return row;
}

function contentData(input: ProblemInput) {
  return {
    kind: upper(input.kind),
    title: input.title,
    statement: input.statement,
    difficulty: upper(input.difficulty),
    tags: input.tags,
    hints: input.hints,
    compare: upper(input.compare ?? "exact"),
    timeLimitMs: input.timeLimitMs,
    memoryMb: input.memoryMb,
    setupSql: input.setupSql,
    languages: {
      create: input.languages.map((lang) => ({
        language: lang.language,
        entryPath: lang.entryPath,
        starterFiles: lang.starterFiles,
        solutionFiles: lang.solutionFiles,
      })),
    },
    tests: {
      create: input.tests.map((test, position) => ({
        position,
        input: test.input,
        expected: test.expected ?? null,
        isSample: test.sample ?? false,
        explanation: test.explanation ?? null,
      })),
    },
  };
}

function validateInBackground(row: ProblemRow) {
  startValidation(row.id, row.version).catch((err: unknown) => {
    logger.error({ err, problemId: row.id }, "validation failed to start");
  });
}

/**
 * The one write path for a problem's content: create, upsert, patch and revision restore all
 * end here. A change to tests, solutions or limits bumps the version and validates it again.
 */
async function saveProblem(
  actor: Actor,
  existing: ProblemRow | null,
  slug: string,
  raw: ProblemInput,
  action: "create" | "update" | "revert",
): Promise<ProblemRow> {
  const input = normalize(raw);
  if (existing) {
    assertCanEdit(actor, existing);
    const before = inputOf(existing);
    if (existing.slug === slug && JSON.stringify(before) === JSON.stringify(input)) return existing;

    const regrade = gradingKey(before) !== gradingKey(input);
    const data = contentData(input);
    const updated = await prisma.$transaction(async (tx) => {
      const row = await tx.problem.update({
        where: { id: existing.id },
        data: {
          ...data,
          slug,
          languages: { deleteMany: {}, ...data.languages },
          tests: { deleteMany: {}, ...data.tests },
          ...(regrade && {
            version: { increment: 1 },
            validation: "PENDING",
            validationReport: Prisma.DbNull,
          }),
        },
        include: problemInclude,
      });
      await recordChange(tx, actor, row, action);
      return row;
    });
    await invalidate(problemViewCacheKey(existing.slug), problemViewCacheKey(slug));
    if (regrade) validateInBackground(updated);
    return updated;
  }

  const created = await prisma.$transaction(async (tx) => {
    const row = await tx.problem.create({
      data: {
        ...contentData(input),
        slug,
        source: actor.kind === "user" ? "MANUAL" : "INTEGRATION",
        ...(actor.kind === "user"
          ? { createdById: actor.profile.id }
          : { integrationId: actor.id }),
      },
      include: problemInclude,
    });
    await recordChange(tx, actor, row, action);
    return row;
  });
  await invalidate(problemViewCacheKey(slug));
  validateInBackground(created);
  return created;
}

function rethrowSlugTaken(err: unknown): never {
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
    throw new AppError(ErrorCode.Conflict, "Another problem already uses that slug", {
      field: "slug",
    });
  }
  throw err;
}

export async function listProblems({
  status,
  kind,
  source,
  deleted,
  q,
  cursor,
}: z.output<typeof ContentProblemsQuerySchema>): Promise<Page<ContentProblemSummary>> {
  const rows = await prisma.problem.findMany({
    where: {
      deletedAt: deleted ? { not: null } : null,
      ...(status && { status: upper(status) }),
      ...(kind && { kind: upper(kind) }),
      ...(source && { source: upper(source) }),
      ...(q && {
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { slug: { contains: q.toLowerCase() } },
        ],
      }),
    },
    include: authorSelect,
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    take: PAGE_SIZE + 1,
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
  });
  const items = rows.slice(0, PAGE_SIZE).map(toSummary);
  return { items, nextCursor: rows.length > PAGE_SIZE ? (items.at(-1)?.id ?? null) : null };
}

export async function getProblem(where: { id: string } | { slug: string }) {
  return toContentProblem(await findProblem(where));
}

/** Create or replace by slug, so a retried automation updates instead of duplicating. New content is always a draft. */
export async function upsertProblem(actor: Actor, slug: string, input: ProblemInput) {
  const existing = await prisma.problem.findUnique({ where: { slug }, include: problemInclude });
  const row = await saveProblem(actor, existing, slug, input, existing ? "update" : "create").catch(
    rethrowSlugTaken,
  );
  return { problem: toContentProblem(row), created: !existing };
}

export async function patchProblem(
  actor: Actor,
  id: string,
  { slug, ...patch }: z.output<typeof ProblemPatchSchema>,
) {
  const existing = await findProblem({ id });
  const row = await saveProblem(
    actor,
    existing,
    slug ?? existing.slug,
    { ...inputOf(existing), ...patch },
    "update",
  ).catch(rethrowSlugTaken);
  return toContentProblem(row);
}

export async function setProblemStatus(actor: Actor, id: string, status: ContentStatus) {
  const existing = await findProblem({ id });
  const to = upper(status);
  assertCanChangeStatus(actor, existing, to);
  if (existing.status === to) return toContentProblem(existing);

  const row = await prisma.$transaction(async (tx) => {
    const updated = await tx.problem.update({
      where: { id },
      data: {
        status: to,
        // Publishing by a person is the review. An API key publishing leaves it unreviewed.
        ...(to === "PUBLISHED" && {
          reviewedById: actor.kind === "user" ? actor.profile.id : null,
          reviewedAt: actor.kind === "user" ? new Date() : null,
        }),
      },
      include: problemInclude,
    });
    await recordChange(tx, actor, updated, "status", {
      from: lower(existing.status),
      to: status,
    });
    return updated;
  });
  await invalidate(problemViewCacheKey(row.slug));
  return toContentProblem(row);
}

/** Runs the reference solutions again, e.g. after the code runner was offline. */
export async function validateProblem(actor: Actor, id: string) {
  const existing = await findProblem({ id });
  if (existing.deletedAt) {
    throw new AppError(ErrorCode.Conflict, "This content is deleted. Restore it first.");
  }
  await startValidation(existing.id, existing.version);
  return getProblem({ id });
}

/** Soft delete: hidden everywhere until restored. */
export async function setProblemDeleted(actor: Actor, id: string, deleted: boolean) {
  const existing = await findProblem({ id });
  if (Boolean(existing.deletedAt) === deleted) return toContentProblem(existing);

  const row = await prisma.$transaction(async (tx) => {
    const updated = await tx.problem.update({
      where: { id },
      data: { deletedAt: deleted ? new Date() : null },
      include: problemInclude,
    });
    await recordChange(tx, actor, updated, deleted ? "delete" : "restore");
    return updated;
  });
  await invalidate(problemViewCacheKey(row.slug));
  return toContentProblem(row);
}

export async function listProblemRevisions(id: string): Promise<ContentRevisionSummary[]> {
  const rows = await prisma.contentRevision.findMany({
    where: { entityType: "problem", entityId: id },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      action: true,
      createdAt: true,
      actor: { select: { id: true, username: true } },
      integration: { select: { id: true, name: true } },
    },
  });
  return rows.map((row) => ({
    id: row.id,
    action: row.action,
    author: authorOf({ createdBy: row.actor, integration: row.integration }),
    createdAt: row.createdAt.toISOString(),
  }));
}

/** Puts back a revision's content as a new change. Status and slug stay as they are now. */
export async function restoreProblemRevision(actor: Actor, id: string, revisionId: string) {
  const [existing, revision] = await Promise.all([
    findProblem({ id }),
    prisma.contentRevision.findFirst({
      where: { id: revisionId, entityType: "problem", entityId: id },
      select: { snapshot: true },
    }),
  ]);
  if (!revision) throw notFound("Revision");
  const { input } = revision.snapshot as { input: ProblemInput };
  return toContentProblem(await saveProblem(actor, existing, existing.slug, input, "revert"));
}
