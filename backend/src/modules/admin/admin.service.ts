import {
  ErrorCode,
  type AdminUser,
  type AdminUsersQuerySchema,
  type AuditLogEntry,
  type Page,
  type Role,
} from "@codefrnd/shared";
import type { z } from "zod";
import { Prisma } from "../../generated/prisma/client";
import { recordAudit } from "../../lib/audit";
import { invalidate } from "../../lib/cache";
import { AppError } from "../../lib/errors";
import { prisma } from "../../lib/prisma";
import { getEntitlements } from "../billing/billing.service";
import { runLimitsCacheKey } from "../lab/lab.service";
import { profileCacheKey, type SessionProfile } from "../me/me.service";

const PAGE_SIZE = 25;

interface UserRow {
  id: string;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  role: Role;
  createdAt: Date;
  email: string | null;
  lastSignInAt: Date | null;
  runtimeProfileId: string | null;
}

// Cursor = "<createdAt ISO>|<id>" so pagination stays stable while new users sign up.
function decodeCursor(cursor: string | undefined): { createdAt: Date; id: string } | null {
  if (!cursor) return null;
  const [createdAt, id] = Buffer.from(cursor, "base64url").toString().split("|");
  const date = new Date(createdAt ?? "");
  if (!id || Number.isNaN(date.getTime())) throw new AppError(ErrorCode.BadRequest, "Bad cursor");
  return { createdAt: date, id };
}

export async function listUsers(
  { query, role, cursor }: z.output<typeof AdminUsersQuerySchema>,
  includeEmail: boolean,
): Promise<Page<AdminUser>> {
  const after = decodeCursor(cursor);
  const search = query ? `%${query.replace(/[%_\\]/g, "\\$&")}%` : null;

  // Emails live in Supabase's auth.users, which Prisma doesn't model.
  const rows = await prisma.$queryRaw<UserRow[]>`
    SELECT p.id, p.username, p."displayName", p."avatarUrl", p.role, p."createdAt",
           p."runtimeProfileId", u.email, u.last_sign_in_at AS "lastSignInAt"
    FROM "Profile" p
    JOIN auth.users u ON u.id = p.id
    WHERE TRUE
      ${search ? Prisma.sql`AND (p.username ILIKE ${search} OR p."displayName" ILIKE ${search} OR u.email ILIKE ${search})` : Prisma.empty}
      ${role ? Prisma.sql`AND p.role = ${role}::"Role"` : Prisma.empty}
      ${after ? Prisma.sql`AND (p."createdAt", p.id) < (${after.createdAt}, ${after.id}::uuid)` : Prisma.empty}
    ORDER BY p."createdAt" DESC, p.id DESC
    LIMIT ${PAGE_SIZE + 1}`;

  const page = rows.slice(0, PAGE_SIZE);
  const entitlements = await getEntitlements(page.map((row) => row.id));
  const items = page.map((row) => ({
    ...row,
    email: includeEmail ? row.email : null,
    createdAt: row.createdAt.toISOString(),
    lastSignInAt: row.lastSignInAt?.toISOString() ?? null,
    tier: entitlements.get(row.id)?.tier ?? "free",
    tierUntil: entitlements.get(row.id)?.until ?? null,
  }));
  const last = rows.length > PAGE_SIZE ? rows[PAGE_SIZE - 1] : undefined;
  return {
    items,
    nextCursor: last
      ? Buffer.from(`${last.createdAt.toISOString()}|${last.id}`).toString("base64url")
      : null,
  };
}

export async function setUserRole(actor: SessionProfile, userId: string, role: Role) {
  if (userId === actor.id) {
    throw new AppError(ErrorCode.BadRequest, "You can't change your own role");
  }
  const target = await prisma.profile.findUnique({ where: { id: userId }, select: { role: true } });
  if (!target) throw new AppError(ErrorCode.NotFound, "User not found");
  if (target.role === role) return;

  await prisma.$transaction(async (tx) => {
    await tx.profile.update({ where: { id: userId }, data: { role } });
    await recordAudit(
      {
        actorId: actor.id,
        action: "user.role.update",
        targetType: "user",
        targetId: userId,
        metadata: { from: target.role, to: role },
      },
      tx,
    );
  });
  await invalidate(profileCacheKey(userId));
}

/** `profileId` null puts the user back on the default runtime profile. */
export async function setUserRuntimeProfile(
  actor: SessionProfile,
  userId: string,
  profileId: string | null,
) {
  const target = await prisma.profile.findUnique({
    where: { id: userId },
    select: { runtimeProfileId: true },
  });
  if (!target) throw new AppError(ErrorCode.NotFound, "User not found");
  if (target.runtimeProfileId === profileId) return;

  try {
    await prisma.$transaction(async (tx) => {
      await tx.profile.update({ where: { id: userId }, data: { runtimeProfileId: profileId } });
      await recordAudit(
        {
          actorId: actor.id,
          action: "user.runtimeProfile.update",
          targetType: "user",
          targetId: userId,
          metadata: { from: target.runtimeProfileId, to: profileId },
        },
        tx,
      );
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2003") {
      throw new AppError(ErrorCode.NotFound, "Runtime profile not found");
    }
    throw err;
  }
  await invalidate(runLimitsCacheKey(userId));
}

export async function listAuditLog(cursor: string | undefined): Promise<Page<AuditLogEntry>> {
  const rows = await prisma.auditLog.findMany({
    take: PAGE_SIZE + 1,
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    include: {
      actor: { select: { id: true, username: true } },
      integration: { select: { id: true, name: true } },
    },
  });
  const items = rows.slice(0, PAGE_SIZE).map((row) => ({
    id: row.id,
    action: row.action,
    targetType: row.targetType,
    targetId: row.targetId,
    metadata: row.metadata,
    createdAt: row.createdAt.toISOString(),
    actor: row.actor,
    integration: row.integration,
  }));
  return { items, nextCursor: rows.length > PAGE_SIZE ? (items.at(-1)?.id ?? null) : null };
}
