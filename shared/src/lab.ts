import { z } from "zod";
import { LANGUAGE_IDS, type LanguageId } from "./languages";
import { FilePathSchema } from "./schemas/common";

export const LAB_RUNS_QUEUE = "lab-runs";
export const LAB_RESULTS_QUEUE = "lab-results";
export const labRunKey = (runId: string) => `lab:run:${runId}`;
export const labRunChannel = (runId: string) => `lab:run:${runId}:events`;

export const LAB_LIMITS = {
  maxFiles: 100,
  maxFileBytes: 256 * 1024,
  maxStdinBytes: 64 * 1024,
  maxOutputBytes: 64 * 1024,
  runTimeoutMs: 3000,
  compileTimeoutMs: 10_000,
} as const;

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
}

export interface StageResult {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  signal: string | null;
}

export interface RunResult {
  /** "error" means the lab itself failed (not the user's code). */
  outcome: "ok" | "compile_error" | "runtime_error" | "timeout" | "error";
  compile: StageResult | null;
  run: StageResult | null;
  durationMs: number;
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
