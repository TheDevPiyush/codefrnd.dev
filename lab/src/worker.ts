import {
  LAB_RESULTS_QUEUE,
  labRunChannel,
  labRunKey,
  labRunsQueue,
  type RunEvent,
  type RunFinishedJob,
  type RunJob,
  type RunResult,
  type RunState,
} from "@codefrnd/shared";
import { Queue, Worker, type Job } from "bullmq";
import { Redis } from "ioredis";
import { pino } from "pino";
import { env } from "./env";
import { execute, LabUnavailableError } from "./piston";

const logger = pino({
  level: env.LOG_LEVEL,
  ...(env.NODE_ENV === "production"
    ? {}
    : { transport: { target: "pino-pretty", options: { singleLine: true } } }),
});

const connection = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });
const publisher = new Redis(env.REDIS_URL);
const finishedQueue = new Queue<RunFinishedJob>(LAB_RESULTS_QUEUE, { connection });

const RUN_STATE_TTL_SECONDS = 60 * 60;

// The state key lets late subscribers catch up; the channel pushes live updates to the API.
async function publish(job: RunJob, event: RunEvent) {
  const state: RunState = { ...event, userId: job.userId };
  await publisher
    .multi()
    .set(labRunKey(job.runId), JSON.stringify(state), "EX", RUN_STATE_TTL_SECONDS)
    .publish(labRunChannel(job.runId), JSON.stringify(event))
    .exec();
}

async function finish(job: RunJob, result: RunResult) {
  await publish(job, { status: "finished", result });
  await finishedQueue.add(
    "finished",
    {
      runId: job.runId,
      userId: job.userId,
      projectId: job.projectId,
      language: job.language,
      result,
      finishedAt: new Date().toISOString(),
    },
    {
      jobId: job.runId,
      attempts: 5,
      backoff: { type: "exponential", delay: 1000 },
      removeOnComplete: true,
      removeOnFail: { age: 7 * 24 * 3600 },
    },
  );
}

async function processRun(job: Job<RunJob>) {
  await publish(job.data, { status: "running" });
  const result = await execute(job.data);
  await finish(job.data, result);
  logger.info(
    {
      runId: job.data.runId,
      language: job.data.language,
      pool: job.data.limits.pool,
      outcome: result.outcome,
      ms: result.durationMs,
    },
    "run finished",
  );
}

function onFailed(job: Job<RunJob> | undefined, err: Error) {
  if (!job) return;
  const retriesLeft = job.attemptsMade < (job.opts.attempts ?? 1);
  logger.error({ runId: job.data.runId, err: err.message, retriesLeft }, "run failed");
  if (retriesLeft) return;

  const message =
    err instanceof LabUnavailableError
      ? "The code runner is unavailable right now. Please try again in a moment."
      : "Something went wrong while running your code.";
  void finish(job.data, {
    outcome: "error",
    message,
    compile: null,
    run: null,
    durationMs: 0,
    usage: null,
  });
}

// Concurrency is per pool, so a VM serving several pools must have Piston sized for the sum.
const workers = env.LAB_POOLS.map((pool) => {
  const worker = new Worker<RunJob>(labRunsQueue(pool), processRun, {
    connection,
    concurrency: env.LAB_CONCURRENCY,
  });
  worker.on("failed", onFailed);
  return worker;
});

logger.info(
  { pools: env.LAB_POOLS, concurrency: env.LAB_CONCURRENCY, piston: env.PISTON_URL },
  "lab worker ready",
);

async function shutdown(signal: string) {
  logger.info(`${signal} received, finishing in-flight runs`);
  await Promise.all(workers.map((worker) => worker.close()));
  await Promise.allSettled([finishedQueue.close(), publisher.quit(), connection.quit()]);
  process.exit(0);
}

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    void shutdown(signal);
  });
}
