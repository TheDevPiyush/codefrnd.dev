import {
  APPEND_RUN_EVENT_SCRIPT,
  LAB_RESULTS_QUEUE,
  LAB_RUN_TTL,
  labRunChannel,
  labRunControlChannel,
  labRunKey,
  labRunLogKey,
  labRunsQueue,
  labRunStopKey,
  labRunViewerKey,
  LAB_VIEWER_LEASE,
  type RunControl,
  type RunEventInput,
  type RunFinishedJob,
  type RunJob,
  type RunResult,
  type RunState,
} from "@codefrnd/shared";
import { Queue, Worker, type Job } from "bullmq";
import { Redis } from "ioredis";
import { pino } from "pino";
import { env } from "./env";
import { execute, LabUnavailableError } from "./sandbox";

const logger = pino({
  level: env.LOG_LEVEL,
  ...(env.NODE_ENV === "production"
    ? {}
    : { transport: { target: "pino-pretty", options: { singleLine: true } } }),
});

const connection = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });
const subscriber = new Redis(env.REDIS_URL);
const finishedQueue = new Queue<RunFinishedJob>(LAB_RESULTS_QUEUE, { connection });

const OUTPUT_FLUSH_MS = 25;
const OUTPUT_FLUSH_BYTES = 16 * 1024;

const publisher = new Redis(env.REDIS_URL) as Redis & {
  appendRunEvent(logKey: string, channel: string, event: string, ttl: number): Promise<number>;
};
publisher.defineCommand("appendRunEvent", { numberOfKeys: 2, lua: APPEND_RUN_EVENT_SCRIPT });

function emit(job: RunJob, event: RunEventInput) {
  return publisher.appendRunEvent(
    labRunLogKey(job.runId),
    labRunChannel(job.runId),
    JSON.stringify(event),
    LAB_RUN_TTL.stateSeconds,
  );
}

async function setStatus(job: RunJob, status: RunState["status"]) {
  const state: RunState = { status, userId: job.userId };
  await publisher.set(labRunKey(job.runId), JSON.stringify(state), "EX", LAB_RUN_TTL.stateSeconds);
}

// The API saves the result and only then tells the browser the run finished, so anything the
// browser refreshes next (the streak, the free run slot) already includes this run.
async function finish(job: RunJob, result: RunResult, outputs?: string[]) {
  await finishedQueue.add(
    "finished",
    {
      runId: job.runId,
      userId: job.userId,
      projectId: job.projectId,
      purpose: job.purpose,
      language: job.language,
      result,
      outputs,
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

// One subscription per active run, fanned out from a single connection.
const controlHandlers = new Map<string, (control: RunControl) => void>();
subscriber.on("message", (channel: string, message: string) => {
  controlHandlers.get(channel)?.(JSON.parse(message) as RunControl);
});

const stoppedBeforeStart: RunResult = {
  outcome: "stopped",
  exitCode: null,
  signal: null,
  durationMs: 0,
  usage: null,
};

async function processRun({ data: job }: Job<RunJob>) {
  // An interactive run is only worth running while someone watches it. Graded runs finish anyway,
  // so their verdict is saved even if the page was closed.
  const needsViewer = job.purpose.type === "run";
  if (
    (await publisher.exists(labRunStopKey(job.runId))) ||
    (needsViewer && !(await publisher.exists(labRunViewerKey(job.runId))))
  ) {
    await finish(job, stoppedBeforeStart);
    return;
  }

  // Many tiny writes (a print loop) become one event every few milliseconds.
  let pending: { stream: "stdout" | "stderr"; data: string } | null = null;
  let flushTimer: ReturnType<typeof setTimeout> | undefined;
  const flush = () => {
    clearTimeout(flushTimer);
    flushTimer = undefined;
    if (pending) void emit(job, { type: "output", ...pending });
    pending = null;
  };

  // Validation fills in expected output that was left out, so it needs every test's stdout.
  const outputs: string[] | undefined = job.purpose.type === "validation" ? [] : undefined;

  const execution = execute(job, {
    onStage(stage) {
      flush();
      const status = stage === "compile" ? "compiling" : "running";
      void emit(job, { type: "status", status });
      void setStatus(job, status);
    },
    onOutput(stream, data) {
      if (pending && pending.stream !== stream) flush();
      pending = { stream, data: (pending?.data ?? "") + data };
      if (pending.data.length >= OUTPUT_FLUSH_BYTES) flush();
      else flushTimer ??= setTimeout(flush, OUTPUT_FLUSH_MS);
    },
    onTest(outcome, output) {
      void emit(job, { type: "test", outcome });
      if (outputs) outputs[outcome.index] = output;
    },
  });

  const channel = labRunControlChannel(job.runId);
  controlHandlers.set(channel, (control) => {
    if (control.type === "stdin") execution.write(control.data);
    else if (control.type === "eof") execution.endInput();
    else execution.stop();
  });
  await subscriber.subscribe(channel);

  const watchViewer = needsViewer
    ? setInterval(() => {
        void publisher.exists(labRunViewerKey(job.runId)).then((watched) => {
          if (watched) return;
          logger.info({ runId: job.runId }, "nobody is watching, stopping run");
          execution.stop();
        });
      }, LAB_VIEWER_LEASE.renewMs)
    : undefined;

  try {
    // A stop sent while the subscription was being set up would otherwise be missed.
    if (await publisher.exists(labRunStopKey(job.runId))) execution.stop();
    const result = await execution.result;
    flush();
    await finish(job, result, outputs);
    logger.info(
      {
        runId: job.runId,
        language: job.language,
        pool: job.limits.pool,
        outcome: result.outcome,
        ms: result.durationMs,
      },
      "run finished",
    );
  } finally {
    clearInterval(watchViewer);
    clearTimeout(flushTimer);
    controlHandlers.delete(channel);
    await subscriber.unsubscribe(channel);
  }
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
    exitCode: null,
    signal: null,
    durationMs: 0,
    usage: null,
  });
}

// Concurrency is per pool, so a machine serving several pools runs up to the sum at once.
const workers = env.LAB_POOLS.map((pool) => {
  const worker = new Worker<RunJob>(labRunsQueue(pool), processRun, {
    connection,
    concurrency: env.LAB_CONCURRENCY,
  });
  worker.on("failed", onFailed);
  return worker;
});

logger.info({ pools: env.LAB_POOLS, concurrency: env.LAB_CONCURRENCY }, "lab worker ready");

async function shutdown(signal: string) {
  logger.info(`${signal} received, finishing in-flight runs`);
  await Promise.all(workers.map((worker) => worker.close()));
  await Promise.allSettled([
    finishedQueue.close(),
    publisher.quit(),
    subscriber.quit(),
    connection.quit(),
  ]);
  process.exit(0);
}

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    void shutdown(signal);
  });
}
