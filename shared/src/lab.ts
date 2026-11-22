import { z } from "zod";
import { LANGUAGE_IDS, type LanguageId } from "./languages";
import { FilePathSchema } from "./schemas/common";

export const RUN_POOLS = ["standard", "heavy"] as const;
export type RunPool = (typeof RUN_POOLS)[number];

/** Each pool is its own queue, so heavy runs only land on workers sized for them. */
export const labRunsQueue = (pool: RunPool) => `lab-runs-${pool}`;
export const LAB_RESULTS_QUEUE = "lab-results";
export const labRunKey = (runId: string) => `lab:run:${runId}`;
export const labRunChannel = (runId: string) => `lab:run:${runId}:events`;

export const LAB_LIMITS = {
  maxFiles: 100,
  maxFileBytes: 256 * 1024,
  maxStdinBytes: 64 * 1024,
} as const;

// Piston rejects requests above its own configured limits, so these must match the
// PISTON_* ceilings in docker-compose.yml.
export const LAB_LIMIT_CEILING = {
  runTimeoutMs: 15_000,
  compileTimeoutMs: 30_000,
  memoryMb: 1024,
} as const;

export const RunLimitsSchema = z.object({
  runTimeoutMs: z.number().int().min(500).max(LAB_LIMIT_CEILING.runTimeoutMs),
  compileTimeoutMs: z.number().int().min(1000).max(LAB_LIMIT_CEILING.compileTimeoutMs),
  memoryMb: z.number().int().min(64).max(LAB_LIMIT_CEILING.memoryMb),
  runsPerMinute: z.number().int().min(1).max(600),
  maxConcurrentRuns: z.number().int().min(1).max(32),
  /** Wall-clock seconds of compile + run per UTC day; null means unlimited. */
  dailyComputeSeconds: z.number().int().min(1).nullable(),
  pool: z.enum(RUN_POOLS),
  /** BullMQ priority: 1 is served first. */
  priority: z.number().int().min(1).max(100),
});
export type RunLimits = z.infer<typeof RunLimitsSchema>;

export const DEFAULT_RUN_LIMITS: RunLimits = {
  runTimeoutMs: 3000,
  compileTimeoutMs: 10_000,
  memoryMb: 256,
  runsPerMinute: 20,
  maxConcurrentRuns: 2,
  dailyComputeSeconds: 600,
  pool: "standard",
  priority: 10,
};

/** Field-wise most generous of two profiles: a lab's profile can only raise a user's limits. */
export function mergeRunLimits(a: RunLimits, b: RunLimits): RunLimits {
  return {
    runTimeoutMs: Math.max(a.runTimeoutMs, b.runTimeoutMs),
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

/** Queue payload from the API to lab workers. */
export interface RunJob {
  runId: string;
  userId: string;
  projectId?: string;
  language: LanguageId;
  entryPath: string;
  files: { path: string; content: string }[];
  stdin: string;
  limits: RunLimits;
}

export interface StageResult {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  signal: string | null;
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
    | "memory_limit"
    | "output_limit"
    | "error";
  compile: StageResult | null;
  run: StageResult | null;
  durationMs: number;
  /** Compile + run totals reported by the sandbox; null when nothing ran. */
  usage: RunUsage | null;
  /** Limits the run was given, so the UI can explain why it was stopped. */
  limits?: Pick<RunLimits, "runTimeoutMs" | "memoryMb">;
  message?: string;
}

export type RunState =
  | { status: "queued" | "running"; userId: string }
  | { status: "finished"; userId: string; result: RunResult };

export type RunEvent = { status: "queued" | "running" } | { status: "finished"; result: RunResult };

/** Queue payload from lab workers back to the API, which persists it. */
export interface RunFinishedJob {
  runId: string;
  userId: string;
  projectId?: string;
  language: LanguageId;
  result: RunResult;
  finishedAt: string;
}
