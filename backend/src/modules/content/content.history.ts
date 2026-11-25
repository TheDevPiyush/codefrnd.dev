import { ErrorCode, type ContentAuthor, type ContentRevisionSummary } from "@codefrnd/shared";
import { Prisma } from "../../generated/prisma/client";
import { actorColumns, type Actor } from "../../lib/actor";
import { recordAudit } from "../../lib/audit";
import { lower } from "../../lib/enum-case";
import { AppError, notFound } from "../../lib/errors";
import { prisma } from "../../lib/prisma";

// What every kind of content shares: who wrote it, and a revision plus an audit entry for every
// change, which is what lets any change be looked back on and undone.

export type ContentEntity = "problem" | "course" | "lesson";
type Status = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export const authorInclude = {
  createdBy: { select: { id: true, username: true } },
  integration: { select: { id: true, name: true } },
} as const;

export function authorOf(row: {
  createdBy: { id: string; username: string } | null;
  integration: { id: string; name: string } | null;
}): ContentAuthor | null {
  if (row.integration) return { kind: "integration", ...row.integration };
  if (row.createdBy) return { kind: "user", ...row.createdBy };
  return null;
}

/** The columns a new piece of content records about who made it. */
export function creatorColumns(actor: Actor) {
  return actor.kind === "user"
    ? { source: "MANUAL" as const, createdById: actor.profile.id }
    : { source: "INTEGRATION" as const, integrationId: actor.id };
}

/** A status change. Publishing by a person is the review; an API key publishing leaves it unreviewed. */
export function statusData(actor: Actor, to: Status) {
  return {
    status: to,
    ...(to === "PUBLISHED" && {
      reviewedById: actor.kind === "user" ? actor.profile.id : null,
      reviewedAt: actor.kind === "user" ? new Date() : null,
    }),
  };
}

export async function recordChange(
  tx: Prisma.TransactionClient,
  actor: Actor,
  entity: { type: ContentEntity; id: string; slug: string; status: Status; input: unknown },
  action: string,
  metadata: Prisma.InputJsonObject = {},
) {
  await tx.contentRevision.create({
    data: {
      entityType: entity.type,
      entityId: entity.id,
      action,
      snapshot: {
        slug: entity.slug,
        status: lower(entity.status),
        input: entity.input as Prisma.InputJsonValue,
      },
      ...actorColumns(actor),
    },
  });
  await recordAudit(
    {
      ...actorColumns(actor),
      action: `${entity.type}.${action}`,
      targetType: entity.type,
      targetId: entity.id,
      metadata: { slug: entity.slug, ...metadata },
    },
    tx,
  );
}

export async function listRevisions(
  type: ContentEntity,
  id: string,
): Promise<ContentRevisionSummary[]> {
  const rows = await prisma.contentRevision.findMany({
    where: { entityType: type, entityId: id },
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

/** The content as it was at a revision, to be saved again as a new change. */
export async function revisionInput<T>(type: ContentEntity, id: string, revisionId: string) {
  const revision = await prisma.contentRevision.findFirst({
    where: { id: revisionId, entityType: type, entityId: id },
    select: { snapshot: true },
  });
  if (!revision) throw notFound("Revision");
  return (revision.snapshot as { input: T }).input;
}

export function rethrowSlugTaken(err: unknown): never {
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
    throw new AppError(ErrorCode.Conflict, "That slug is already used", { field: "slug" });
  }
  throw err;
}
