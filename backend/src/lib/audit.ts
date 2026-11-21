import type { Prisma } from "../generated/prisma/client";
import { prisma } from "./prisma";

interface AuditEntry {
  actorId: string;
  action: string;
  targetType: string;
  targetId?: string;
  metadata?: Prisma.InputJsonValue;
}

export function recordAudit(entry: AuditEntry, db: Prisma.TransactionClient = prisma) {
  return db.auditLog.create({ data: entry });
}
