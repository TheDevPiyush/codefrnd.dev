import { createHash, randomBytes } from "node:crypto";
import {
  INTEGRATION_SCOPES,
  type CreatedIntegration,
  type CreateIntegrationSchema,
  type IntegrationScope,
  type IntegrationSummary,
  type UpdateIntegrationSchema,
} from "@codefrnd/shared";
import type { z } from "zod";
import type { Prisma } from "../../generated/prisma/client";
import { recordAudit } from "../../lib/audit";
import { notFound } from "../../lib/errors";
import { logger } from "../../lib/logger";
import { prisma } from "../../lib/prisma";
import type { SessionProfile } from "../me/me.service";

const KEY_PREFIX = "cfk_";
const LAST_USED_PRECISION_MS = 60_000;

export const isApiKey = (token: string) => token.startsWith(KEY_PREFIX);

// The key is 32 random bytes, so a fast hash is enough: there's nothing to brute-force.
const hashKey = (key: string) => createHash("sha256").update(key).digest("hex");

const summarySelect = {
  id: true,
  name: true,
  keyPrefix: true,
  scopes: true,
  lastUsedAt: true,
  expiresAt: true,
  revokedAt: true,
  createdAt: true,
  createdBy: { select: { id: true, username: true } },
} satisfies Prisma.IntegrationSelect;

const grantedScopes = (scopes: string[]) =>
  INTEGRATION_SCOPES.filter((scope) => scopes.includes(scope));

function toSummary(
  row: Prisma.IntegrationGetPayload<{ select: typeof summarySelect }>,
): IntegrationSummary {
  return {
    ...row,
    scopes: grantedScopes(row.scopes),
    lastUsedAt: row.lastUsedAt?.toISOString() ?? null,
    expiresAt: row.expiresAt?.toISOString() ?? null,
    revokedAt: row.revokedAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function listIntegrations(): Promise<IntegrationSummary[]> {
  const rows = await prisma.integration.findMany({
    select: summarySelect,
    orderBy: [{ revokedAt: { sort: "desc", nulls: "first" } }, { createdAt: "desc" }],
  });
  return rows.map(toSummary);
}

export async function createIntegration(
  actor: SessionProfile,
  { name, scopes, expiresInDays }: z.output<typeof CreateIntegrationSchema>,
): Promise<CreatedIntegration> {
  const key = KEY_PREFIX + randomBytes(32).toString("base64url");
  const row = await prisma.$transaction(async (tx) => {
    const created = await tx.integration.create({
      data: {
        name,
        keyPrefix: key.slice(0, KEY_PREFIX.length + 8),
        keyHash: hashKey(key),
        scopes: grantedScopes(scopes),
        createdById: actor.id,
        expiresAt: expiresInDays ? new Date(Date.now() + expiresInDays * 86_400_000) : null,
      },
      select: summarySelect,
    });
    await recordAudit(
      {
        actorId: actor.id,
        action: "integration.create",
        targetType: "integration",
        targetId: created.id,
        metadata: { name, scopes: created.scopes },
      },
      tx,
    );
    return created;
  });
  return { ...toSummary(row), key };
}

export async function updateIntegration(
  actor: SessionProfile,
  id: string,
  { scopes, revoked }: z.output<typeof UpdateIntegrationSchema>,
): Promise<IntegrationSummary> {
  const current = await prisma.integration.findUnique({
    where: { id },
    select: { scopes: true, revokedAt: true },
  });
  if (!current) throw notFound("Integration");

  return prisma.$transaction(async (tx) => {
    const row = await tx.integration.update({
      where: { id },
      data: {
        ...(scopes && { scopes: grantedScopes(scopes) }),
        ...(revoked && !current.revokedAt && { revokedAt: new Date() }),
      },
      select: summarySelect,
    });
    await recordAudit(
      {
        actorId: actor.id,
        action: revoked ? "integration.revoke" : "integration.update",
        targetType: "integration",
        targetId: id,
        metadata: { from: current.scopes, to: row.scopes },
      },
      tx,
    );
    return toSummary(row);
  });
}

/** The integration a key belongs to, or null when the key is unknown, revoked or expired. */
export async function findIntegrationByKey(
  key: string,
): Promise<{ id: string; name: string; scopes: IntegrationScope[] } | null> {
  const row = await prisma.integration.findUnique({
    where: { keyHash: hashKey(key) },
    select: {
      id: true,
      name: true,
      scopes: true,
      lastUsedAt: true,
      expiresAt: true,
      revokedAt: true,
    },
  });
  if (!row || row.revokedAt || (row.expiresAt && row.expiresAt <= new Date())) return null;

  // Only roughly recent, so a busy automation doesn't write on every request.
  if (!row.lastUsedAt || Date.now() - row.lastUsedAt.getTime() > LAST_USED_PRECISION_MS) {
    prisma.integration
      .update({ where: { id: row.id }, data: { lastUsedAt: new Date() } })
      .catch((err: unknown) => {
        logger.warn({ err, id: row.id }, "couldn't record key use");
      });
  }
  return { id: row.id, name: row.name, scopes: grantedScopes(row.scopes) };
}
