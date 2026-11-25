ALTER TABLE "Profile" ADD COLUMN "timeZone" TEXT NOT NULL DEFAULT 'UTC';

CREATE TABLE "ActivityDay" (
    "userId" UUID NOT NULL,
    "day" DATE NOT NULL,
    "runs" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ActivityDay_pkey" PRIMARY KEY ("userId","day")
);

ALTER TABLE "ActivityDay" ADD CONSTRAINT "ActivityDay_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Earlier runs, on UTC days since no time zone was known then. A run that never started has no CPU time.
INSERT INTO "ActivityDay" ("userId", "day", "runs")
SELECT "userId", ("finishedAt" AT TIME ZONE 'UTC')::date, count(*)
FROM "LabRun"
WHERE "outcome" <> 'ERROR' AND "cpuMs" IS NOT NULL
GROUP BY 1, 2;
