-- Free tier: one run at a time, at most 30 seconds of real time each.
UPDATE "RuntimeProfile" SET "sessionTimeoutMs" = 30000, "maxConcurrentRuns" = 1 WHERE "key" = 'free';
