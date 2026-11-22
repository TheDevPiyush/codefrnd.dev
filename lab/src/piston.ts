import {
  LANGUAGES,
  type RunJob,
  type RunResult,
  type RunUsage,
  type StageResult,
} from "@codefrnd/shared";
import { env } from "./env";

/** The runner itself is unreachable or broken; the job is retried. User-code failures are results, not errors. */
export class LabUnavailableError extends Error {}

interface PistonStage {
  stdout: string;
  stderr: string;
  code: number | null;
  signal: string | null;
  /** isolate status: TO = time limit, OL = output limit, RE = runtime error, SG = signal. */
  status?: string | null;
  message?: string | null;
  cpu_time?: number | null;
  wall_time?: number | null;
  memory?: number | null;
}

const toStage = (stage: PistonStage): StageResult => ({
  stdout: stage.stdout,
  stderr: stage.stderr,
  exitCode: stage.code,
  signal: stage.signal,
});

// The cgroup OOM killer sends SIGKILL (exit 137) once usage reaches the cap.
const outOfMemory = (stage: PistonStage, memoryLimitBytes: number) =>
  stage.code === 137 && (stage.memory ?? 0) >= memoryLimitBytes * 0.95;

function usageOf(stages: (PistonStage | null)[]): RunUsage | null {
  const ran = stages.filter((stage) => stage !== null);
  if (ran.length === 0) return null;
  return {
    cpuMs: Math.round(ran.reduce((sum, stage) => sum + (stage.cpu_time ?? 0), 0)),
    wallMs: Math.round(ran.reduce((sum, stage) => sum + (stage.wall_time ?? 0), 0)),
    memoryBytes: Math.max(...ran.map((stage) => stage.memory ?? 0)),
  };
}

export async function execute(job: RunJob): Promise<RunResult> {
  const language = LANGUAGES[job.language];
  const { limits } = job;
  const memoryLimitBytes = limits.memoryMb * 1024 * 1024;
  const entry = job.files.find((file) => file.path === job.entryPath);
  if (!entry) {
    return {
      outcome: "error",
      message: `Entry file "${job.entryPath}" doesn't exist`,
      compile: null,
      run: null,
      durationMs: 0,
      usage: null,
    };
  }

  // Piston runs the first file, so the entry file goes first.
  const files = [entry, ...job.files.filter((file) => file !== entry)].map((file) => ({
    name: file.path,
    content: file.content,
  }));

  const startedAt = performance.now();
  let res: Response;
  try {
    res = await fetch(new URL("/api/v2/execute", env.PISTON_URL), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        language: language.pistonLanguage,
        version: "*",
        files,
        stdin: job.stdin,
        run_timeout: limits.runTimeoutMs,
        run_cpu_time: limits.runTimeoutMs,
        run_memory_limit: memoryLimitBytes,
        compile_timeout: limits.compileTimeoutMs,
        compile_cpu_time: limits.compileTimeoutMs,
        compile_memory_limit: memoryLimitBytes,
      }),
      signal: AbortSignal.timeout(limits.compileTimeoutMs + limits.runTimeoutMs + 15_000),
    });
  } catch (err) {
    throw new LabUnavailableError(`Piston unreachable: ${String(err)}`);
  }
  const durationMs = Math.round(performance.now() - startedAt);

  if (res.status >= 500) throw new LabUnavailableError(`Piston responded ${res.status}`);
  const body = (await res.json()) as {
    message?: string;
    compile?: PistonStage;
    run?: PistonStage;
  };
  if (!res.ok) {
    const message = body.message?.includes("runtime is unknown")
      ? `${language.label} isn't installed on this runner yet`
      : (body.message ?? `Piston responded ${res.status}`);
    return { outcome: "error", message, compile: null, run: null, durationMs, usage: null };
  }

  const compile = body.compile ?? null;
  const run = body.run ?? null;
  let outcome: RunResult["outcome"] = "ok";
  if (compile && (compile.code !== 0 || compile.status === "TO")) outcome = "compile_error";
  else if (run?.status === "TO") outcome = "timeout";
  else if (run?.status === "OL") outcome = "output_limit";
  else if (run && outOfMemory(run, memoryLimitBytes)) outcome = "memory_limit";
  else if (run && run.code !== 0) outcome = "runtime_error";

  return {
    outcome,
    compile: compile && toStage(compile),
    run: run && toStage(run),
    durationMs,
    usage: usageOf([compile, run]),
    limits: { runTimeoutMs: limits.runTimeoutMs, memoryMb: limits.memoryMb },
  };
}
