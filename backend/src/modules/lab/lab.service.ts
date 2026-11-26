import {
  APPEND_RUN_EVENT_SCRIPT,
  DEFAULT_RUN_LIMITS,
  DEFAULT_TEST_TIME_LIMIT_MS,
  ErrorCode,
  LAB_RESULTS_QUEUE,
  LAB_RUN_TTL,
  LAB_VIEWER_LEASE,
  labRunChannel,
  labRunControlChannel,
  labRunKey,
  labRunLogKey,
  labRunsQueue,
  labRunStopKey,
  labRunViewerKey,
  mergeRunLimits,
  RUN_POOLS,
  type CreateRuntimeProfileSchema,
  type GradingSpec,
  type LabUsage,
  type LanguageId,
  type RunControl,
  type RunEvent,
  type RunFinishedJob,
  type RunJob,
  type RunLimits,
  type RunPool,
  type RunPurpose,
  type RunRequestSchema,
  type RunResult,
  type RunState,
  type RuntimeProfile,
  type UpdateRuntimeProfileSchema,
} from "@codefrnd/shared";
import { Queue, Worker } from "bullmq";
import { Redis } from "ioredis";
import type { z } from "zod";
import { env } from "../../env";
import {
  Prisma,
  type RunOutcome,
  type RuntimeProfile as RuntimeProfileRow,
} from "../../generated/prisma/client";
import { recordAudit } from "../../lib/audit";
import { cached } from "../../lib/cache";
import { AppError } from "../../lib/errors";
import { logger } from "../../lib/logger";
import { prisma } from "../../lib/prisma";
import { redis } from "../../lib/redis";
import { consumeRateLimit } from "../../middleware/rate-limit";
import { countsTowardStreak, recordRun } from "../activity/activity.service";
import { tierRuntimeProfileId } from "../billing/billing.service";
import { recordValidation } from "../content/content.validation";
import { loadProfile, type SessionProfile } from "../me/me.service";
import { recordSubmissionResult } from "../practice/practice.service";

const bullConnection = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });
const runsQueues = Object.fromEntries(
  RUN_POOLS.map((pool) => [
    pool,
    new Queue<RunJob>(labRunsQueue(pool), { connection: bullConnection }),
  ]),
) as Record<RunPool, Queue<RunJob>>;

const LIMITS_CACHE_SECONDS = 60;

export const runLimitsCacheKey = (userId: string) => `lab:limits:user:${userId}`;
const activeRunsKey = (userId: string) => `lab:active:${userId}`;
const computeKey = (userId: string, day: string) => `lab:compute:${userId}:${day}`;
const utcDay = (date = new Date()) => date.toISOString().slice(0, 10);

const workerCounts = new Map<RunPool, { value: number; checkedAt: number }>();

export async function labWorkersOnline(pool: RunPool = "standard"): Promise<number> {
  const cachedCount = workerCounts.get(pool);
  if (cachedCount && Date.now() - cachedCount.checkedAt <= 10_000) return cachedCount.value;
  const value = await runsQueues[pool].getWorkersCount();
  workerCounts.set(pool, { value, checkedAt: Date.now() });
  return value;
}

const toLimits = (row: RuntimeProfileRow): RunLimits => ({
  runTimeoutMs: row.runTimeoutMs,
  sessionTimeoutMs: row.sessionTimeoutMs,
  compileTimeoutMs: row.compileTimeoutMs,
  memoryMb: row.memoryMb,
  runsPerMinute: row.runsPerMinute,
  maxConcurrentRuns: row.maxConcurrentRuns,
  dailyComputeSeconds: row.dailyComputeSeconds,
  pool: row.pool,
  priority: row.priority,
});

/** A runtime profile's limits; null (or a profile that's gone) means the default profile. */
export async function profileLimits(profileId: string | null): Promise<RunLimits> {
  const row =
    (profileId && (await prisma.runtimeProfile.findUnique({ where: { id: profileId } }))) ||
    (await prisma.runtimeProfile.findFirst({ where: { isDefault: true } }));
  return row ? toLimits(row) : DEFAULT_RUN_LIMITS;
}

/** The user's own limits: a profile an admin assigned them, else their tier's, else the default. */
function resolveUserLimits(userId: string): Promise<RunLimits> {
  return cached(runLimitsCacheKey(userId), LIMITS_CACHE_SECONDS, async () => {
    const user = await prisma.profile.findUnique({
      where: { id: userId },
      select: { runtimeProfileId: true },
    });
    return profileLimits(user?.runtimeProfileId ?? (await tierRuntimeProfileId(userId)));
  });
}

const tooMany = (message: string) => new AppError(ErrorCode.RateLimited, message);

/** `maxDurationMs`: how long until the run stops counting as running if its result never arrives. */
async function enforceQuotas(
  userId: string,
  runId: string,
  limits: RunLimits,
  maxDurationMs: number,
) {
  const perMinute = await consumeRateLimit(`lab-run:${userId}`, 60);
  if (perMinute && perMinute.count > limits.runsPerMinute) {
    throw tooMany(
      `You can start ${limits.runsPerMinute} runs a minute. Try again in ${perMinute.retryAfterSeconds}s.`,
    );
  }

  if (limits.dailyComputeSeconds !== null) {
    const usedMs = Number((await redis.get(computeKey(userId, utcDay()))) ?? 0);
    if (usedMs >= limits.dailyComputeSeconds * 1000) {
      throw tooMany(
        `You've used today's ${Math.round(limits.dailyComputeSeconds / 60)} minutes of CPU time. It resets at 00:00 UTC.`,
      );
    }
  }

  // Add first, then count, so two simultaneous requests can't both slip under the limit.
  // Scores are expiry times: a run whose result never arrives stops counting on its own.
  const key = activeRunsKey(userId);
  const now = Date.now();
  const expiresAt = now + maxDurationMs + 60_000;
  const [, , [, active]] = (await redis
    .multi()
    .zremrangebyscore(key, 0, now)
    .zadd(key, expiresAt, runId)
    .zcard(key)
    .pexpire(key, expiresAt - now)
    .exec()) as [unknown, unknown, [Error | null, number], unknown];
  if (active > limits.maxConcurrentRuns) {
    await redis.zrem(key, runId);
    throw tooMany(
      limits.maxConcurrentRuns === 1
        ? "Another program of yours is still running. Stop it or wait for it to finish."
        : `You already have ${limits.maxConcurrentRuns} programs running. Wait for one to finish.`,
    );
  }
}

export async function startRun(
  userId: string,
  request: z.output<typeof RunRequestSchema>,
): Promise<string> {
  let limits = await resolveUserLimits(userId);
  let projectId: string | undefined;
  if (request.projectId) {
    const workspace = await prisma.workspace.findFirst({
      where: { id: request.projectId, ownerId: userId },
      select: { id: true, runtimeProfile: true },
    });
    if (workspace) {
      projectId = workspace.id;
      if (workspace.runtimeProfile) {
        limits = mergeRunLimits(limits, toLimits(workspace.runtimeProfile));
      }
    }
  }

  await assertWorkersOnline(limits.pool);
  const runId = crypto.randomUUID();
  await enforceQuotas(userId, runId, limits, limits.compileTimeoutMs + limits.sessionTimeoutMs);
  // Covers the moment until the browser opens the event stream, which then keeps it alive.
  await renewRunViewer(runId);
  await enqueue({ runId, userId, projectId, purpose: { type: "run" }, ...request, limits });
  return runId;
}

export interface GradedRun {
  userId: string;
  purpose: RunPurpose;
  language: LanguageId;
  entryPath: string;
  files: { path: string; content: string }[];
  grading: GradingSpec;
  timeLimitMs: number | null;
  memoryMb: number | null;
}

/**
 * Queues a program to be checked against tests. Every test gets the problem's limits, whoever runs
 * it; a learner's submission counts against their own quotas like any run.
 */
export async function startGradedRun({ timeLimitMs, memoryMb, ...run }: GradedRun) {
  const runTimeoutMs = timeLimitMs ?? DEFAULT_TEST_TIME_LIMIT_MS;
  const limits: RunLimits = {
    ...DEFAULT_RUN_LIMITS,
    runTimeoutMs,
    sessionTimeoutMs: Math.max(5000, runTimeoutMs * 3),
    memoryMb: memoryMb ?? DEFAULT_RUN_LIMITS.memoryMb,
    pool: "standard",
  };
  await assertWorkersOnline(limits.pool);
  const runId = crypto.randomUUID();
  if (run.purpose.type === "submission") {
    const userLimits = await resolveUserLimits(run.userId);
    limits.priority = userLimits.priority;
    const maxDurationMs =
      limits.compileTimeoutMs + run.grading.tests.length * limits.sessionTimeoutMs;
    await enforceQuotas(run.userId, runId, userLimits, maxDurationMs);
  }
  await enqueue({ runId, ...run, stdin: "", limits });
  return runId;
}

async function assertWorkersOnline(pool: RunPool) {
  if ((await labWorkersOnline(pool)) > 0) return;
  logger.warn({ pool }, "no lab worker serves this pool");
  throw new AppError(
    ErrorCode.UpstreamUnavailable,
    pool === "standard"
      ? "The code runner is offline. Please try again shortly."
      : `No ${pool} runner is online right now. Please try again shortly.`,
  );
}

async function enqueue(job: RunJob) {
  const state: RunState = { status: "queued", userId: job.userId };
  await redis.set(labRunKey(job.runId), JSON.stringify(state), "EX", LAB_RUN_TTL.stateSeconds);
  await runsQueues[job.limits.pool].add("run", job, {
    jobId: job.runId,
    priority: job.limits.priority,
    attempts: 2,
    backoff: { type: "fixed", delay: 1000 },
    removeOnComplete: true,
    removeOnFail: { age: 3600 },
  });
}

export async function getRunState(userId: string, runId: string): Promise<RunState> {
  const raw = await redis.get(labRunKey(runId));
  const state = raw ? (JSON.parse(raw) as RunState) : null;
  if (!state || state.userId !== userId) throw new AppError(ErrorCode.NotFound, "Run not found");
  return state;
}

/** Events with seq > `after`, oldest first. The worker numbers them from 1 in list order. */
export async function readRunLog(runId: string, after: number): Promise<RunEvent[]> {
  const raw = await redis.lrange(labRunLogKey(runId), after, -1);
  return raw.map((event) => JSON.parse(event) as RunEvent);
}

export async function renewRunViewer(runId: string) {
  await redis.set(labRunViewerKey(runId), "1", "EX", LAB_VIEWER_LEASE.ttlSeconds);
}

export async function sendRunControl(userId: string, runId: string, control: RunControl) {
  const state = await getRunState(userId, runId);
  if (state.status === "finished") {
    throw new AppError(ErrorCode.Conflict, "This program has already finished");
  }
  // A run still in the queue has no worker listening yet; the worker checks this key on pickup.
  if (control.type === "stop") {
    await redis.set(labRunStopKey(runId), "1", "EX", LAB_RUN_TTL.stateSeconds);
  }
  await redis.publish(labRunControlChannel(runId), JSON.stringify(control));
}

export async function getLabUsage(userId: string): Promise<LabUsage> {
  const limits = await resolveUserLimits(userId);
  const usedMs = Number((await redis.get(computeKey(userId, utcDay()))) ?? 0);
  const resetsAt = new Date();
  resetsAt.setUTCHours(24, 0, 0, 0);
  return {
    limits,
    computeUsedSeconds: Math.round(usedMs / 1000),
    resetsAt: resetsAt.toISOString(),
  };
}

// One subscriber connection for the whole process, fanned out to SSE listeners per run.
const subscriber = new Redis(env.REDIS_URL);
const listeners = new Map<string, Set<(event: RunEvent) => void>>();

subscriber.on("message", (channel: string, message: string) => {
  const event = JSON.parse(message) as RunEvent;
  for (const listener of listeners.get(channel) ?? []) listener(event);
});

export async function subscribeToRun(runId: string, listener: (event: RunEvent) => void) {
  const channel = labRunChannel(runId);
  let set = listeners.get(channel);
  if (!set) {
    set = new Set();
    listeners.set(channel, set);
    await subscriber.subscribe(channel);
  }
  set.add(listener);

  return () => {
    set.delete(listener);
    if (set.size === 0) {
      listeners.delete(channel);
      void subscriber.unsubscribe(channel);
    }
  };
}

const OUTCOMES: Record<RunResult["outcome"], RunOutcome> = {
  ok: "OK",
  compile_error: "COMPILE_ERROR",
  runtime_error: "RUNTIME_ERROR",
  timeout: "TIMEOUT",
  session_timeout: "SESSION_TIMEOUT",
  memory_limit: "MEMORY_LIMIT",
  output_limit: "OUTPUT_LIMIT",
  stopped: "STOPPED",
  error: "ERROR",
};

const runEvents = new Redis(env.REDIS_URL) as Redis & {
  appendRunEvent(logKey: string, channel: string, event: string, ttl: number): Promise<number>;
};
runEvents.defineCommand("appendRunEvent", { numberOfKeys: 2, lua: APPEND_RUN_EVENT_SCRIPT });

async function announceFinished({ runId, userId, result }: RunFinishedJob) {
  const finished = JSON.stringify({ type: "finished", result });
  await runEvents.appendRunEvent(
    labRunLogKey(runId),
    labRunChannel(runId),
    finished,
    LAB_RUN_TTL.stateSeconds,
  );
  const state: RunState = { status: "finished", userId };
  await runEvents
    .multi()
    .set(labRunKey(runId), JSON.stringify(state), "EX", LAB_RUN_TTL.stateSeconds)
    .expire(labRunLogKey(runId), LAB_RUN_TTL.finishedLogSeconds)
    .exec();
}

// Lab workers have no database access; they hand finished runs back through this queue. A run is
// announced as finished only once it is saved, its run slot freed, its streak day counted and,
// for a submission, its verdict and the learner's progress recorded.
export function startRunResultsConsumer() {
  const worker = new Worker<RunFinishedJob>(
    LAB_RESULTS_QUEUE,
    async ({ data }) => {
      if (data.purpose.type === "validation") {
        await recordValidation(data);
        await announceFinished(data);
        return;
      }
      const { result } = data;
      const finishedAt = new Date(data.finishedAt);
      const profile = await loadProfile(data.userId);
      // The run and its streak day are saved together, so a retried job counts neither twice.
      const count = await prisma.$transaction(async (tx) => {
        const { count } = await tx.labRun.createMany({
          data: {
            id: data.runId,
            userId: data.userId,
            workspaceId: data.projectId ?? null,
            language: data.language,
            outcome: OUTCOMES[result.outcome],
            exitCode: result.exitCode,
            durationMs: result.durationMs,
            cpuMs: result.usage?.cpuMs ?? null,
            memoryBytes: result.usage?.memoryBytes ?? null,
            finishedAt,
          },
          skipDuplicates: true,
        });
        if (count === 1 && profile && countsTowardStreak(result)) {
          await recordRun(tx, data.userId, profile.timeZone, finishedAt);
        }
        if (count === 1 && data.purpose.type === "submission") {
          await recordSubmissionResult(tx, data, profile?.timeZone ?? "UTC");
        }
        return count;
      });

      const tx = redis.multi().zrem(activeRunsKey(data.userId), data.runId);
      // Only charge the first delivery, so a retried job isn't billed twice.
      if (count === 1 && result.usage) {
        const key = computeKey(data.userId, utcDay(finishedAt));
        tx.incrby(key, result.usage.cpuMs).expire(key, 48 * 3600);
      }
      await tx.exec();
      await announceFinished(data);
    },
    { connection: new Redis(env.REDIS_URL, { maxRetriesPerRequest: null }), concurrency: 4 },
  );
  worker.on("failed", (job, err) => {
    logger.error({ runId: job?.data.runId, err: err.message }, "saving lab run failed");
    // Out of retries: the run goes unrecorded, but the browser still needs to hear it ended.
    if (job && job.attemptsMade >= (job.opts.attempts ?? 1)) {
      announceFinished(job.data).catch(() => {});
    }
  });
  return worker;
}

export async function listRuntimeProfiles(): Promise<RuntimeProfile[]> {
  const rows = await prisma.runtimeProfile.findMany({
    orderBy: [{ isDefault: "desc" }, { runTimeoutMs: "asc" }],
    include: { _count: { select: { users: true } } },
  });
  return rows.map(({ _count, ...row }) => ({
    ...toLimits(row),
    id: row.id,
    key: row.key,
    name: row.name,
    isDefault: row.isDefault,
    userCount: _count.users,
  }));
}

function rethrowDuplicateKey(err: unknown): never {
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
    throw new AppError(ErrorCode.Conflict, "A profile with that key already exists");
  }
  throw err;
}

export async function createRuntimeProfile(
  actor: SessionProfile,
  input: z.output<typeof CreateRuntimeProfileSchema>,
) {
  await prisma
    .$transaction(async (tx) => {
      const row = await tx.runtimeProfile.create({ data: input });
      await recordAudit(
        {
          actorId: actor.id,
          action: "runtimeProfile.create",
          targetType: "runtimeProfile",
          targetId: row.id,
          metadata: input,
        },
        tx,
      );
    })
    .catch(rethrowDuplicateKey);
}

// Users' resolved limits are cached for LIMITS_CACHE_SECONDS, so edits apply within a minute.
export async function updateRuntimeProfile(
  actor: SessionProfile,
  id: string,
  input: z.output<typeof UpdateRuntimeProfileSchema>,
) {
  const before = await prisma.runtimeProfile.findUnique({ where: { id } });
  if (!before) throw new AppError(ErrorCode.NotFound, "Profile not found");

  await prisma
    .$transaction(async (tx) => {
      await tx.runtimeProfile.update({ where: { id }, data: input });
      await recordAudit(
        {
          actorId: actor.id,
          action: "runtimeProfile.update",
          targetType: "runtimeProfile",
          targetId: id,
          metadata: { from: { key: before.key, ...toLimits(before) }, to: input },
        },
        tx,
      );
    })
    .catch(rethrowDuplicateKey);
}

export async function closeLab() {
  await Promise.allSettled([
    ...Object.values(runsQueues).map((queue) => queue.close()),
    subscriber.quit(),
    runEvents.quit(),
    bullConnection.quit(),
  ]);
}
