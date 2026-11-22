import {
  DEFAULT_RUN_LIMITS,
  ErrorCode,
  LAB_RESULTS_QUEUE,
  labRunChannel,
  labRunControlChannel,
  labRunKey,
  labRunLogKey,
  labRunsQueue,
  labRunStopKey,
  mergeRunLimits,
  RUN_POOLS,
  type CreateRuntimeProfileSchema,
  type LabUsage,
  type RunControl,
  type RunEvent,
  type RunFinishedJob,
  type RunJob,
  type RunLimits,
  type RunPool,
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
import type { SessionProfile } from "../me/me.service";

const bullConnection = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });
const runsQueues = Object.fromEntries(
  RUN_POOLS.map((pool) => [
    pool,
    new Queue<RunJob>(labRunsQueue(pool), { connection: bullConnection }),
  ]),
) as Record<RunPool, Queue<RunJob>>;

const RUN_STATE_TTL_SECONDS = 60 * 60;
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

/** The user's own limits: their assigned profile, else the default one. */
function resolveUserLimits(userId: string): Promise<RunLimits> {
  return cached(runLimitsCacheKey(userId), LIMITS_CACHE_SECONDS, async () => {
    const user = await prisma.profile.findUnique({
      where: { id: userId },
      select: { runtimeProfile: true },
    });
    const row =
      user?.runtimeProfile ??
      (await prisma.runtimeProfile.findFirst({ where: { isDefault: true } }));
    return row ? toLimits(row) : DEFAULT_RUN_LIMITS;
  });
}

const tooMany = (message: string) => new AppError(ErrorCode.RateLimited, message);

async function enforceQuotas(userId: string, runId: string, limits: RunLimits) {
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
  const expiresAt = now + limits.compileTimeoutMs + limits.sessionTimeoutMs + 60_000;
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
      `You already have ${limits.maxConcurrentRuns} runs in progress. Wait for one to finish.`,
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

  if ((await labWorkersOnline(limits.pool)) === 0) {
    logger.warn({ pool: limits.pool }, "no lab worker serves this pool");
    throw new AppError(
      ErrorCode.UpstreamUnavailable,
      limits.pool === "standard"
        ? "The code runner is offline. Please try again shortly."
        : `No ${limits.pool} runner is online right now. Please try again shortly.`,
    );
  }

  const runId = crypto.randomUUID();
  await enforceQuotas(userId, runId, limits);

  const state: RunState = { status: "queued", userId };
  await redis.set(labRunKey(runId), JSON.stringify(state), "EX", RUN_STATE_TTL_SECONDS);
  await runsQueues[limits.pool].add(
    "run",
    { runId, userId, projectId, ...request, limits },
    {
      jobId: runId,
      priority: limits.priority,
      attempts: 2,
      backoff: { type: "fixed", delay: 1000 },
      removeOnComplete: true,
      removeOnFail: { age: 3600 },
    },
  );
  return runId;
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

export async function sendRunControl(userId: string, runId: string, control: RunControl) {
  const state = await getRunState(userId, runId);
  if (state.status === "finished") {
    throw new AppError(ErrorCode.Conflict, "This program has already finished");
  }
  // A run still in the queue has no worker listening yet; the worker checks this key on pickup.
  if (control.type === "stop") {
    await redis.set(labRunStopKey(runId), "1", "EX", RUN_STATE_TTL_SECONDS);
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

// Lab workers have no database access; they hand finished runs back through this queue.
export function startRunResultsConsumer() {
  const worker = new Worker<RunFinishedJob>(
    LAB_RESULTS_QUEUE,
    async ({ data }) => {
      const { result } = data;
      const { count } = await prisma.labRun.createMany({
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
          finishedAt: new Date(data.finishedAt),
        },
        skipDuplicates: true,
      });

      const tx = redis.multi().zrem(activeRunsKey(data.userId), data.runId);
      // Only charge the first delivery, so a retried job isn't billed twice.
      if (count === 1 && result.usage) {
        const key = computeKey(data.userId, utcDay(new Date(data.finishedAt)));
        tx.incrby(key, result.usage.cpuMs).expire(key, 48 * 3600);
      }
      await tx.exec();
    },
    { connection: new Redis(env.REDIS_URL, { maxRetriesPerRequest: null }), concurrency: 4 },
  );
  worker.on("failed", (job, err) => {
    logger.error({ runId: job?.data.runId, err: err.message }, "saving lab run failed");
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
    bullConnection.quit(),
  ]);
}
