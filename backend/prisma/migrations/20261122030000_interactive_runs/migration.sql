-- AlterEnum

ALTER TYPE "RunOutcome" ADD VALUE 'SESSION_TIMEOUT';
ALTER TYPE "RunOutcome" ADD VALUE 'STOPPED';

-- AlterTable
ALTER TABLE "RuntimeProfile" ADD COLUMN     "sessionTimeoutMs" INTEGER NOT NULL DEFAULT 60000;


-- Paid and heavy tiers get longer interactive sessions.
UPDATE "RuntimeProfile" SET "sessionTimeoutMs" = 300000 WHERE "key" IN ('pro', 'heavy');
