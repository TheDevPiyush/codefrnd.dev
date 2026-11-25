-- AlterTable
ALTER TABLE "ProblemProgress" ADD COLUMN     "solvedOnAttempt" INTEGER;

-- CreateIndex
CREATE INDEX "Submission_problemId_createdAt_idx" ON "Submission"("problemId", "createdAt");

-- Earlier solves: the graded submissions made up to the moment of the solve.
UPDATE "ProblemProgress" pp
SET "solvedOnAttempt" = (
  SELECT COUNT(*)
  FROM "Submission" s
  WHERE s."userId" = pp."userId"
    AND s."problemId" = pp."problemId"
    AND s."verdict" IS NOT NULL
    AND s."verdict" <> 'ERROR'
    AND s."createdAt" <= pp."solvedAt"
)
WHERE pp."status" = 'SOLVED';
