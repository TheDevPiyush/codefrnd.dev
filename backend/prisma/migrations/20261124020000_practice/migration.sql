-- CreateEnum
CREATE TYPE "Verdict" AS ENUM ('ACCEPTED', 'WRONG_ANSWER', 'TIME_LIMIT', 'MEMORY_LIMIT', 'RUNTIME_ERROR', 'COMPILE_ERROR', 'OUTPUT_LIMIT', 'ERROR');

-- CreateEnum
CREATE TYPE "ProgressStatus" AS ENUM ('ATTEMPTED', 'SOLVED');

-- AlterEnum
ALTER TYPE "WorkspaceKind" ADD VALUE 'PRACTICE';

-- AlterTable
ALTER TABLE "ActivityDay" ADD COLUMN     "drills" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "puzzles" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Workspace" ADD COLUMN     "problemId" TEXT;

-- CreateTable
CREATE TABLE "Submission" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "problemId" TEXT NOT NULL,
    "problemVersion" INTEGER NOT NULL,
    "language" TEXT NOT NULL,
    "files" JSONB NOT NULL,
    "verdict" "Verdict",
    "passed" INTEGER NOT NULL DEFAULT 0,
    "total" INTEGER NOT NULL,
    "timeMs" INTEGER,
    "memoryBytes" BIGINT,
    "result" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Submission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProblemProgress" (
    "userId" UUID NOT NULL,
    "problemId" TEXT NOT NULL,
    "status" "ProgressStatus" NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "solvedAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProblemProgress_pkey" PRIMARY KEY ("userId","problemId")
);

-- CreateIndex
CREATE INDEX "Submission_userId_problemId_createdAt_idx" ON "Submission"("userId", "problemId", "createdAt");

-- CreateIndex
CREATE INDEX "ProblemProgress_problemId_status_idx" ON "ProblemProgress"("problemId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "Workspace_ownerId_problemId_language_key" ON "Workspace"("ownerId", "problemId", "language");

-- AddForeignKey
ALTER TABLE "Workspace" ADD CONSTRAINT "Workspace_problemId_fkey" FOREIGN KEY ("problemId") REFERENCES "Problem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Submission" ADD CONSTRAINT "Submission_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Submission" ADD CONSTRAINT "Submission_problemId_fkey" FOREIGN KEY ("problemId") REFERENCES "Problem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProblemProgress" ADD CONSTRAINT "ProblemProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProblemProgress" ADD CONSTRAINT "ProblemProgress_problemId_fkey" FOREIGN KEY ("problemId") REFERENCES "Problem"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Keep the new tables out of the Supabase Data API (see init migration).
ALTER TABLE "Submission" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ProblemProgress" ENABLE ROW LEVEL SECURITY;
