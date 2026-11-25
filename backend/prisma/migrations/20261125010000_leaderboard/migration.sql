-- AlterTable
ALTER TABLE "ActivityDay" ADD COLUMN     "points" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Profile" ADD COLUMN     "showOnLeaderboard" BOOLEAN NOT NULL DEFAULT true;

-- CreateIndex
CREATE INDEX "ActivityDay_day_idx" ON "ActivityDay"("day");

-- Points for what was solved and completed before points existed, on the learner's local day
-- (the same rules as shared/src/leaderboard.ts).
UPDATE "ActivityDay" a
SET "points" = earned."points"
FROM (
  SELECT "userId", "day", SUM("points")::int AS "points"
  FROM (
    SELECT pp."userId",
           (pp."solvedAt" AT TIME ZONE 'UTC' AT TIME ZONE p."timeZone")::date AS "day",
           ROUND(CASE pr."difficulty" WHEN 'EASY' THEN 10 WHEN 'MEDIUM' THEN 20 ELSE 40 END
                 * GREATEST(5, 11 - pp."attempts") / 10.0) AS "points"
    FROM "ProblemProgress" pp
    JOIN "Problem" pr ON pr."id" = pp."problemId"
    JOIN "Profile" p ON p."id" = pp."userId"
    WHERE pp."status" = 'SOLVED' AND pr."kind" <> 'EXERCISE'
    UNION ALL
    SELECT lp."userId", (lp."completedAt" AT TIME ZONE 'UTC' AT TIME ZONE p."timeZone")::date, 5
    FROM "LessonProgress" lp
    JOIN "Profile" p ON p."id" = lp."userId"
  ) AS completions
  GROUP BY "userId", "day"
) AS earned
WHERE a."userId" = earned."userId" AND a."day" = earned."day";
