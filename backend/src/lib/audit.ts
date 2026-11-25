import type { Prisma } from "../generated/prisma/client";
import { prisma } from "./prisma";

interface AuditEntry {
  /** The staff member, or `integrationId` for a change made with an API key. */
  actorId?: string;
  integrationId?: string;
  action: string;
  targetType: string;
  targetId?: string;
  metadata?: Prisma.InputJsonValue;
}

export function recordAudit(entry: AuditEntry, db: Prisma.TransactionClient = prisma) {
  return db.auditLog.create({ data: entry });
}
