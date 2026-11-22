-- CreateEnum
CREATE TYPE "RunPool" AS ENUM ('standard', 'heavy');

-- AlterEnum
ALTER TYPE "RunOutcome" ADD VALUE 'MEMORY_LIMIT';
ALTER TYPE "RunOutcome" ADD VALUE 'OUTPUT_LIMIT';

-- AlterTable
ALTER TABLE "LabRun" ADD COLUMN     "cpuMs" INTEGER,
ADD COLUMN     "memoryBytes" BIGINT;

-- AlterTable
ALTER TABLE "Profile" ADD COLUMN     "runtimeProfileId" TEXT;

-- AlterTable
ALTER TABLE "Workspace" ADD COLUMN     "runtimeProfileId" TEXT;

-- CreateTable
CREATE TABLE "RuntimeProfile" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "runTimeoutMs" INTEGER NOT NULL,
    "compileTimeoutMs" INTEGER NOT NULL,
    "memoryMb" INTEGER NOT NULL,
    "runsPerMinute" INTEGER NOT NULL,
    "maxConcurrentRuns" INTEGER NOT NULL,
    "dailyComputeSeconds" INTEGER,
    "pool" "RunPool" NOT NULL DEFAULT 'standard',
    "priority" INTEGER NOT NULL,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RuntimeProfile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RuntimeProfile_key_key" ON "RuntimeProfile"("key");

-- AddForeignKey
ALTER TABLE "Profile" ADD CONSTRAINT "Profile_runtimeProfileId_fkey" FOREIGN KEY ("runtimeProfileId") REFERENCES "RuntimeProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Workspace" ADD CONSTRAINT "Workspace_runtimeProfileId_fkey" FOREIGN KEY ("runtimeProfileId") REFERENCES "RuntimeProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- Keep the table out of the Supabase Data API (see init migration).
ALTER TABLE "RuntimeProfile" ENABLE ROW LEVEL SECURITY;

-- Starting tiers. "free" is the default for every user without an override.
INSERT INTO "RuntimeProfile" ("id", "key", "name", "runTimeoutMs", "compileTimeoutMs", "memoryMb", "runsPerMinute", "maxConcurrentRuns", "dailyComputeSeconds", "pool", "priority", "isDefault", "updatedAt") VALUES
  ('rtp_free',  'free',  'Free',  3000,  10000, 256,  20, 2, 600,  'standard', 10, true,  CURRENT_TIMESTAMP),
  ('rtp_pro',   'pro',   'Pro',   10000, 20000, 512,  60, 4, 7200, 'standard', 1,  false, CURRENT_TIMESTAMP),
  ('rtp_heavy', 'heavy', 'Heavy', 15000, 30000, 1024, 30, 2, 1800, 'heavy',    5,  false, CURRENT_TIMESTAMP);
