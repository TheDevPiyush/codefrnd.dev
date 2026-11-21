import {
  ErrorCode,
  LAB_RESULTS_QUEUE,
  LAB_RUNS_QUEUE,
  labRunChannel,
  labRunKey,
  type RunEvent,
  type RunFinishedJob,
  type RunJob,
  type RunRequestSchema,
  type RunResult,
  type RunState,
} from "@codefrnd/shared";
import { Queue, Worker } from "bullmq";
import { Redis } from "ioredis";
import type { z } from "zod";
import { env } from "../../env";
import type { RunOutcome } from "../../generated/prisma/client";
import { AppError } from "../../lib/errors";
import { logger } from "../../lib/logger";
import { prisma } from "../../lib/prisma";
import { redis } from "../../lib/redis";

const bullConnection = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });
const runsQueue = new Queue<RunJob>(LAB_RUNS_QUEUE, { connection: bullConnection });

const RUN_STATE_TTL_SECONDS = 60 * 60;

let workerCount = { value: 0, checkedAt: 0 };

export async function labWorkersOnline(): Promise<number> {
  if (Date.now() - workerCount.checkedAt > 10_000) {
    workerCount = { value: await runsQueue.getWorkersCount(), checkedAt: Date.now() };
  }
  return workerCount.value;
}

export async function startRun(
  userId: string,
  request: z.output<typeof RunRequestSchema>,
): Promise<string> {
  if ((await labWorkersOnline()) === 0) {
    throw new AppError(
      ErrorCode.UpstreamUnavailable,
      "The code runner is offline. Please try again shortly.",
    );
  }

  let projectId: string | undefined;
  if (request.projectId) {
    const owned = await prisma.workspace.count({
      where: { id: request.projectId, ownerId: userId },
    });
    if (owned) projectId = request.projectId;
  }

  const runId = crypto.randomUUID();
  const state: RunState = { status: "queued", userId };
  await redis.set(labRunKey(runId), JSON.stringify(state), "EX", RUN_STATE_TTL_SECONDS);
  await runsQueue.add(
    "run",
    { runId, userId, projectId, ...request },
    {
      jobId: runId,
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
  error: "ERROR",
};

// Lab workers have no database access; they hand finished runs back through this queue.
export function startRunResultsConsumer() {
  const worker = new Worker<RunFinishedJob>(
    LAB_RESULTS_QUEUE,
    async ({ data }) => {
      await prisma.labRun.upsert({
        where: { id: data.runId },
        update: {},
        create: {
          id: data.runId,
          userId: data.userId,
          workspaceId: data.projectId ?? null,
          language: data.language,
          outcome: OUTCOMES[data.result.outcome],
          exitCode: data.result.run?.exitCode ?? data.result.compile?.exitCode ?? null,
          durationMs: data.result.durationMs,
          finishedAt: new Date(data.finishedAt),
        },
      });
    },
    { connection: new Redis(env.REDIS_URL, { maxRetriesPerRequest: null }), concurrency: 4 },
  );
  worker.on("failed", (job, err) => {
    logger.error({ runId: job?.data.runId, err: err.message }, "saving lab run failed");
  });
  return worker;
}

export async function closeLab() {
  await Promise.allSettled([runsQueue.close(), subscriber.quit(), bullConnection.quit()]);
}
