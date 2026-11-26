import { z } from "zod";
import { LANGUAGE_IDS, type LanguageId } from "./languages";
import type { GradingMode, GradingResult, OutputCompare, TestOutcome } from "./practice";
import { FilePathSchema } from "./schemas/common";

export const RUN_POOLS = ["standard", "heavy"] as const;
export type RunPool = (typeof RUN_POOLS)[number];

/** Each pool is its own queue, so heavy runs only land on workers sized for them. */
export const labRunsQueue = (pool: RunPool) => `lab-runs-${pool}`;
export const LAB_RESULTS_QUEUE = "lab-results";
export const labRunKey = (runId: string) => `lab:run:${runId}`;
/** Every event of a run, in order, so a client that connects late or reconnects can replay it. */
export const labRunLogKey = (runId: string) => `lab:run:${runId}:log`;
export const labRunChannel = (runId: string) => `lab:run:${runId}:events`;
/** API → worker: stdin typed in the terminal and stop requests. */
export const labRunControlChannel = (runId: string) => `lab:run:${runId}:control`;
/** Set when a run is stopped before a worker picked it up. */
export const labRunStopKey = (runId: string) => `lab:run:${runId}:stop`;
/**
 * Lease held while someone has the run's output open. The API renews it from the event stream;
 * the worker stops a run whose lease lapsed (tab closed, page left, connection gone), so short
 * reconnects don't kill the program.
 */
export const labRunViewerKey = (runId: string) => `lab:run:${runId}:viewer`;
export const LAB_VIEWER_LEASE = { ttlSeconds: 10, renewMs: 3000 } as const;
/** How long a run's state lives, and how long its event log is kept once the run has finished. */
export const LAB_RUN_TTL = { stateSeconds: 60 * 60, finishedLogSeconds: 15 * 60 } as const;

/**
 * Redis script (KEYS: log, channel; ARGV: event JSON without seq, ttl). Numbers the event, appends
 * it to the run's log and publishes it in one atomic step, so the log and the live channel always
 * agree on order. The worker appends output with it and the API appends "finished".
 */
export const APPEND_RUN_EVENT_SCRIPT = `
  local seq = redis.call('LLEN', KEYS[1]) + 1
  local event = '{"seq":' .. seq .. ',' .. string.sub(ARGV[1], 2)
  redis.call('RPUSH', KEYS[1], event)
  redis.call('EXPIRE', KEYS[1], ARGV[2])
  redis.call('PUBLISH', KEYS[2], event)
  return seq`;

export const LAB_LIMITS = {
  maxFiles: 100,
  maxFileBytes: 256 * 1024,
  maxStdinBytes: 64 * 1024,
  maxStdinChunkBytes: 4096,
  /** Compile or run output (stdout + stderr) before the program is stopped. */
  maxOutputBytes: 512 * 1024,
} as const;

/** The most any runtime profile can grant. Size lab machines (docker-compose.yml) for these. */
export const LAB_LIMIT_CEILING = {
  runTimeoutMs: 15_000,
  sessionTimeoutMs: 300_000,
  compileTimeoutMs: 30_000,
  memoryMb: 1024,
} as const;

export const RunLimitsSchema = z.object({
  /** CPU time of the program: stops busy loops without punishing a program waiting for input. */
  runTimeoutMs: z.number().int().min(500).max(LAB_LIMIT_CEILING.runTimeoutMs),
  /** Wall-clock time of the program, including time spent waiting for input or sleeping. */
  sessionTimeoutMs: z.number().int().min(5000).max(LAB_LIMIT_CEILING.sessionTimeoutMs),
  compileTimeoutMs: z.number().int().min(1000).max(LAB_LIMIT_CEILING.compileTimeoutMs),
  memoryMb: z.number().int().min(64).max(LAB_LIMIT_CEILING.memoryMb),
  runsPerMinute: z.number().int().min(1).max(600),
  maxConcurrentRuns: z.number().int().min(1).max(32),
  /** CPU seconds of compile + run per UTC day; null means unlimited. */
  dailyComputeSeconds: z.number().int().min(1).nullable(),
  pool: z.enum(RUN_POOLS),
  /** BullMQ priority: 1 is served first. */
  priority: z.number().int().min(1).max(100),
});
export type RunLimits = z.infer<typeof RunLimitsSchema>;

export const DEFAULT_RUN_LIMITS: RunLimits = {
  runTimeoutMs: 3000,
  sessionTimeoutMs: 30_000,
  compileTimeoutMs: 10_000,
  memoryMb: 256,
  runsPerMinute: 20,
  maxConcurrentRuns: 1,
  dailyComputeSeconds: 600,
  pool: "standard",
  priority: 10,
};

/** Field-wise most generous of two profiles: a lab's profile can only raise a user's limits. */
export function mergeRunLimits(a: RunLimits, b: RunLimits): RunLimits {
  return {
    runTimeoutMs: Math.max(a.runTimeoutMs, b.runTimeoutMs),
    sessionTimeoutMs: Math.max(a.sessionTimeoutMs, b.sessionTimeoutMs),
    compileTimeoutMs: Math.max(a.compileTimeoutMs, b.compileTimeoutMs),
    memoryMb: Math.max(a.memoryMb, b.memoryMb),
    runsPerMinute: Math.max(a.runsPerMinute, b.runsPerMinute),
    maxConcurrentRuns: Math.max(a.maxConcurrentRuns, b.maxConcurrentRuns),
    dailyComputeSeconds:
      a.dailyComputeSeconds === null || b.dailyComputeSeconds === null
        ? null
        : Math.max(a.dailyComputeSeconds, b.dailyComputeSeconds),
    pool: a.pool === "heavy" || b.pool === "heavy" ? "heavy" : "standard",
    priority: Math.min(a.priority, b.priority),
  };
}

const ProfileKeySchema = z
  .string()
  .trim()
  .regex(/^[a-z0-9-]{2,32}$/, "Use 2–32 lowercase letters, digits or dashes");

export const CreateRuntimeProfileSchema = RunLimitsSchema.extend({
  key: ProfileKeySchema,
  name: z.string().trim().min(1).max(60),
});
export const UpdateRuntimeProfileSchema = CreateRuntimeProfileSchema.partial();

export const AssignRuntimeProfileSchema = z.object({ profileId: z.string().max(64).nullable() });

export interface RuntimeProfile extends RunLimits {
  id: string;
  key: string;
  name: string;
  isDefault: boolean;
  userCount: number;
}

export interface LabUsage {
  limits: RunLimits;
  computeUsedSeconds: number;
  resetsAt: string;
}

export const RunRequestSchema = z.object({
  language: z.enum(LANGUAGE_IDS),
  entryPath: FilePathSchema,
  files: z
    .array(z.object({ path: FilePathSchema, content: z.string().max(LAB_LIMITS.maxFileBytes) }))
    .min(1)
    .max(LAB_LIMITS.maxFiles),
  stdin: z.string().max(LAB_LIMITS.maxStdinBytes).default(""),
  projectId: z.string().max(64).optional(),
});
export type RunRequest = z.input<typeof RunRequestSchema>;

export interface GradingTest {
  input: string;
  /** Null while validation hasn't filled it from the reference solution yet. */
  expected: string | null;
  sample: boolean;
}

/**
 * The tests a graded run is checked against. Built by the API from the database and passed only
 * to the worker, so hidden tests never reach the browser.
 */
export interface GradingSpec {
  tests: GradingTest[];
  compare: OutputCompare;
  /** SQL: schema and seed data, run before each test's own input. */
  setupSql: string | null;
  /** Submissions and validation stop at the first failing test; running the examples shows them all. */
  stopAtFirstFailure: boolean;
}

/** Why a run happened. It decides what the results consumer does with the finished run. */
export type RunPurpose =
  | { type: "run" }
  /** A problem's reference solution, run to check the problem before it can be published. */
  | { type: "validation"; problemId: string; version: number }
  /** A learner's code: "samples" runs the examples, "all" is a submission that is saved. */
  | { type: "submission"; problemId: string; version: number; mode: GradingMode };

/** Queue payload from the API to lab workers. */
export interface RunJob {
  runId: string;
  userId: string;
  projectId?: string;
  purpose: RunPurpose;
  language: LanguageId;
  entryPath: string;
  files: { path: string; content: string }[];
  stdin: string;
  /** Present for graded runs: the program runs once per test instead of interactively. */
  grading?: GradingSpec;
  limits: RunLimits;
}

export interface RunUsage {
  cpuMs: number;
  wallMs: number;
  memoryBytes: number;
}

export interface RunResult {
  /** "error" means the lab itself failed (not the user's code). */
  outcome:
    | "ok"
    | "compile_error"
    | "runtime_error"
    | "timeout"
    | "session_timeout"
    | "memory_limit"
    | "output_limit"
    | "stopped"
    | "error";
  /** Exit code of the last stage that ran (compile, or run). */
  exitCode: number | null;
  signal: string | null;
  durationMs: number;
  /** Compile + run totals reported by the sandbox; null when nothing ran. */
  usage: RunUsage | null;
  /** Limits the run was given, so the UI can explain why it was stopped. */
  limits?: Pick<RunLimits, "runTimeoutMs" | "sessionTimeoutMs" | "compileTimeoutMs" | "memoryMb">;
  message?: string;
  /** Graded runs: the verdict over all tests. */
  grading?: GradingResult;
}

export type RunStatus = "queued" | "compiling" | "running";

export interface RunState {
  status: RunStatus | "finished";
  userId: string;
}

/** Program output is streamed as it is produced; `seq` orders events and lets clients resume. */
export type RunEvent =
  | { seq: number; type: "status"; status: RunStatus }
  | { seq: number; type: "output"; stream: "stdout" | "stderr"; data: string }
  | { seq: number; type: "test"; outcome: TestOutcome }
  | { seq: number; type: "finished"; result: RunResult };

type WithoutSeq<E> = E extends RunEvent ? Omit<E, "seq"> : never;
export type RunEventInput = WithoutSeq<RunEvent>;

/** "eof" closes the program's input (Ctrl+D), so code reading until end of input can finish. */
export type RunControl = { type: "stdin"; data: string } | { type: "eof" } | { type: "stop" };

export const RunStdinSchema = z.union([
  z.object({ data: z.string().min(1).max(LAB_LIMITS.maxStdinChunkBytes) }),
  z.object({ eof: z.literal(true) }),
]);

/** Queue payload from lab workers back to the API, which persists it. */
export interface RunFinishedJob {
  runId: string;
  userId: string;
  projectId?: string;
  purpose: RunPurpose;
  language: LanguageId;
  result: RunResult;
  /** Validation only: every test's stdout, to fill in expected output that was left out. */
  outputs?: string[];
  finishedAt: string;
}
