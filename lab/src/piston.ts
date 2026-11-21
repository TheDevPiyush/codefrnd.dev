import {
  LAB_LIMITS,
  LANGUAGES,
  type RunJob,
  type RunResult,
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
  status?: string;
  message?: string;
}

const toStage = (stage: PistonStage): StageResult => ({
  stdout: stage.stdout,
  stderr: stage.stderr,
  exitCode: stage.code,
  signal: stage.signal,
});

const timedOut = (stage: PistonStage) =>
  stage.status === "TO" || (stage.signal === "SIGKILL" && stage.code === null);

export async function execute(job: RunJob): Promise<RunResult> {
  const language = LANGUAGES[job.language];
  const entry = job.files.find((file) => file.path === job.entryPath);
  if (!entry) {
    return {
      outcome: "error",
      message: `Entry file "${job.entryPath}" doesn't exist`,
      compile: null,
      run: null,
      durationMs: 0,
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
        run_timeout: LAB_LIMITS.runTimeoutMs,
        compile_timeout: LAB_LIMITS.compileTimeoutMs,
      }),
      signal: AbortSignal.timeout(LAB_LIMITS.compileTimeoutMs + LAB_LIMITS.runTimeoutMs + 15_000),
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
    return { outcome: "error", message, compile: null, run: null, durationMs };
  }

  const compile = body.compile ?? null;
  const run = body.run ?? null;
  let outcome: RunResult["outcome"] = "ok";
  if (compile && (compile.code !== 0 || timedOut(compile))) outcome = "compile_error";
  else if (run && timedOut(run)) outcome = "timeout";
  else if (run && run.code !== 0) outcome = "runtime_error";

  return {
    outcome,
    compile: compile && toStage(compile),
    run: run && toStage(run),
    durationMs,
  };
}
