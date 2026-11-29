import {
  LAB_LIMITS,
  type GradingResult,
  type GradingSpec,
  type RunJob,
  type RunResult,
  type RunUsage,
  type TestOutcome,
  type Verdict,
} from "@codefrnd/shared";
import { execFile, spawn, type ChildProcess } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { constants, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { promisify } from "node:util";
import { env } from "./env";
import { outputsMatch } from "./judge";
import { TOOLCHAINS } from "./languages";

/** The sandbox itself failed (not the user's code); the job is retried. */
export class LabUnavailableError extends Error {}

type Stage = "compile" | "run";
type Stream = "stdout" | "stderr";

export interface RunIo {
  onStage: (stage: Stage) => void;
  onOutput: (stream: Stream, data: string) => void;
  /** Graded runs, after each test. `output` is the program's stdout; only samples show it. */
  onTest: (outcome: TestOutcome, output: string) => void;
}

export interface Execution {
  result: Promise<RunResult>;
  write(data: string): void;
  endInput(): void;
  stop(): void;
}

/** What isolate reports for one compile or run, from its meta file. */
interface StageReport {
  /** TO = time limit, RE = non-zero exit, SG = killed by a signal, XX = isolate failed. */
  status?: string;
  message?: string;
  exitCode: number | null;
  signal: string | null;
  oomKilled: boolean;
  outputLimit: boolean;
  usage: RunUsage;
}

const SANDBOX_ENV = [
  "HOME=/tmp",
  "PATH=/usr/local/bin:/usr/bin:/bin",
  "LANG=C.UTF-8",
  // There is no terminal behind the program, so C stdio would hold output until it exits.
  "LD_PRELOAD=/usr/libexec/coreutils/libstdbuf.so",
  "_STDBUF_O=L",
  "_STDBUF_I=0",
];
const MAX_FILE_KB = 4096;
// Compiler errors and a failed sample's error output are shown with the verdict, cut to this.
const MAX_MESSAGE_CHARS = 8 * 1024;
const SIGNAL_NAMES = new Map(Object.entries(constants.signals).map(([name, n]) => [n, name]));

// One box per run in progress.
const freeBoxes = Array.from({ length: env.LAB_POOLS.length * env.LAB_CONCURRENCY }, (_, id) => id);

const execFileAsync = promisify(execFile);

async function isolate(boxId: number, action: "--init" | "--cleanup") {
  try {
    const { stdout } = await execFileAsync("isolate", ["--cg", `--box-id=${boxId}`, action]);
    return stdout.trim();
  } catch (err) {
    const detail = (err as { stderr?: string }).stderr?.trim() || String(err);
    throw new LabUnavailableError(`isolate ${action} failed: ${detail}`);
  }
}

function parseMeta(text: string): Omit<StageReport, "outputLimit"> {
  const meta = new Map(
    text
      .split("\n")
      .filter(Boolean)
      .map((line) => [line.slice(0, line.indexOf(":")), line.slice(line.indexOf(":") + 1)]),
  );
  const number = (key: string) => (meta.has(key) ? Number(meta.get(key)) : null);
  const exitSignal = number("exitsig");
  return {
    status: meta.get("status"),
    message: meta.get("message"),
    exitCode: number("exitcode"),
    signal: exitSignal === null ? null : (SIGNAL_NAMES.get(exitSignal) ?? null),
    oomKilled: meta.has("cg-oom-killed"),
    usage: {
      cpuMs: Math.round((number("time") ?? 0) * 1000),
      wallMs: Math.round((number("time-wall") ?? 0) * 1000),
      memoryBytes: (number("max-rss") ?? 0) * 1024,
    },
  };
}

/** One test's verdict, from how its run ended and what it printed. */
function verdictOf(
  report: StageReport,
  stdout: string,
  expected: string | null,
  compare: GradingSpec["compare"],
): Verdict {
  if (report.outputLimit) return "output_limit";
  if (report.oomKilled) return "memory_limit";
  if (report.status === "TO") return "time_limit";
  if (report.status || report.exitCode !== 0) return "runtime_error";
  // Nothing to compare yet: validation fills the expected output from this run.
  if (expected === null) return "accepted";
  return outputsMatch(stdout, expected, compare) ? "accepted" : "wrong_answer";
}

/**
 * Compiles and runs a job in an isolate box. An interactive run streams its output and takes
 * stdin live; a graded run (`job.grading`) runs the program once per test and checks its output.
 */
export function execute(job: RunJob, io: RunIo): Execution {
  const toolchain = TOOLCHAINS[job.language];
  const { limits } = job;
  const startedAt = performance.now();
  let current: ChildProcess | null = null;
  let live = false;
  let stopped = false;
  // Input typed while compiling waits for the program, and so does Ctrl+D.
  const pendingStdin: string[] = job.stdin ? [job.stdin] : [];
  let inputEnded = false;

  /** `stdin` null keeps the program's input open for what is typed in the terminal. */
  function runStage(
    boxId: number,
    command: string[],
    cpuMs: number,
    wallMs: number,
    stdin: string | null,
    onOutput: (stream: Stream, text: string) => void,
  ) {
    const metaFile = join(tmpdir(), `box-${boxId}.meta`);
    const child = spawn("isolate", [
      "--cg",
      `--box-id=${boxId}`,
      "--run",
      "--silent",
      `--meta=${metaFile}`,
      "--processes=64",
      "--open-files=256",
      `--fsize=${MAX_FILE_KB}`,
      `--time=${cpuMs / 1000}`,
      `--wall-time=${wallMs / 1000}`,
      "--extra-time=0",
      `--cg-mem=${limits.memoryMb * 1024}`,
      // Java's configuration lives under /etc.
      "--dir=/etc:noexec",
      ...SANDBOX_ENV.flatMap((variable) => ["--env", variable]),
      "--",
      "/usr/bin/env",
      ...command,
    ]);
    current = child;

    child.stdin.on("error", () => {});
    if (stdin === null) {
      live = true;
      for (const data of pendingStdin.splice(0)) child.stdin.write(data);
      if (inputEnded) child.stdin.end();
    } else child.stdin.end(stdin);

    let outputBytes = 0;
    let outputLimit = false;
    const forward = (stream: Stream) => {
      const decoder = new TextDecoder();
      return (chunk: Buffer) => {
        if (stopped || outputLimit) return;
        outputBytes += chunk.byteLength;
        if (outputBytes > LAB_LIMITS.maxOutputBytes) {
          outputLimit = true;
          child.kill("SIGTERM");
          return;
        }
        const text = decoder.decode(chunk, { stream: true });
        if (text) onOutput(stream, text);
      };
    };
    child.stdout.on("data", forward("stdout"));
    child.stderr.on("data", forward("stderr"));

    return new Promise<StageReport>((resolve, reject) => {
      child.on("error", (err) => {
        reject(new LabUnavailableError(`isolate --run failed: ${err.message}`));
      });
      child.on("close", () => {
        current = null;
        live = false;
        readFile(metaFile, "utf8").then(
          (text) => {
            const report = { ...parseMeta(text), outputLimit };
            if (report.status === "XX" && !stopped) {
              reject(new LabUnavailableError(`isolate: ${report.message}`));
            } else resolve(report);
          },
          (err: unknown) => {
            reject(new LabUnavailableError(`isolate left no report: ${String(err)}`));
          },
        );
      });
    });
  }

  function toResult(
    outcome: RunResult["outcome"],
    compile: StageReport | undefined,
    runs: StageReport[],
    extra: Pick<RunResult, "message" | "grading"> = {},
  ): RunResult {
    const stages = compile ? [compile, ...runs] : runs;
    const last = stages.at(-1);
    return {
      outcome,
      ...extra,
      exitCode: last?.exitCode ?? null,
      signal: last?.signal ?? null,
      durationMs: Math.round(performance.now() - startedAt),
      usage: last
        ? {
            cpuMs: stages.reduce((sum, report) => sum + report.usage.cpuMs, 0),
            wallMs: stages.reduce((sum, report) => sum + report.usage.wallMs, 0),
            // The program's peak, not the compiler's.
            memoryBytes: Math.max(...(runs.length ? runs : stages).map((r) => r.usage.memoryBytes)),
          }
        : null,
      limits: {
        runTimeoutMs: limits.runTimeoutMs,
        sessionTimeoutMs: limits.sessionTimeoutMs,
        compileTimeoutMs: limits.compileTimeoutMs,
        memoryMb: limits.memoryMb,
      },
    };
  }

  function compileFailed(compile: StageReport, compilerOutput: string): RunResult {
    if (compile.outputLimit) return toResult("output_limit", compile, []);
    const message =
      compile.status === "TO"
        ? "Compiling took too long."
        : compile.oomKilled
          ? "Compiling ran out of memory."
          : undefined;
    if (!job.grading) return toResult("compile_error", compile, [], { message });
    return toResult("compile_error", compile, [], {
      message,
      grading: {
        verdict: "compile_error",
        passed: 0,
        total: job.grading.tests.length,
        timeMs: 0,
        memoryBytes: 0,
        failed: {
          index: 0,
          sample: true,
          message: message ?? compilerOutput.slice(0, MAX_MESSAGE_CHARS),
        },
      },
    });
  }

  async function runInteractive(boxId: number, compile: StageReport | undefined) {
    io.onStage("run");
    const run = await runStage(
      boxId,
      toolchain.run(job),
      limits.runTimeoutMs,
      limits.sessionTimeoutMs,
      null,
      io.onOutput,
    );
    if (stopped) return toResult("stopped", compile, [run]);
    if (run.outputLimit) return toResult("output_limit", compile, [run]);
    if (run.oomKilled) return toResult("memory_limit", compile, [run]);
    if (run.status === "TO") {
      const timedOut = run.message?.includes("wall clock") ? "session_timeout" : "timeout";
      return toResult(timedOut, compile, [run]);
    }
    return toResult(run.exitCode === 0 ? "ok" : "runtime_error", compile, [run]);
  }

  /** Runs the tests in order. The verdict is the first failing test's, or accepted. */
  async function runTests(boxId: number, compile: StageReport | undefined, grading: GradingSpec) {
    io.onStage("run");
    const runs: StageReport[] = [];
    let verdict: Verdict = "accepted";
    let failed: GradingResult["failed"];
    let passed = 0;

    for (const [index, test] of grading.tests.entries()) {
      if (stopped) break;
      const { command, stdin } = toolchain.test?.(job, test.input) ?? {
        command: toolchain.run(job),
        stdin: test.input,
      };
      const output = { stdout: "", stderr: "" };
      const report = await runStage(
        boxId,
        command,
        limits.runTimeoutMs,
        limits.sessionTimeoutMs,
        stdin,
        (stream, text) => {
          output[stream] += text;
        },
      );
      runs.push(report);

      const testVerdict = verdictOf(report, output.stdout, test.expected, grading.compare);
      io.onTest(
        {
          index,
          sample: test.sample,
          verdict: testVerdict,
          timeMs: report.usage.cpuMs,
          ...(test.sample && {
            actual: output.stdout,
            ...(output.stderr && { error: output.stderr.slice(0, MAX_MESSAGE_CHARS) }),
          }),
        },
        output.stdout,
      );
      if (testVerdict === "accepted") {
        passed++;
      } else if (!failed) {
        verdict = testVerdict;
        // A hidden test never reveals its input, its expected output or what the program printed.
        failed = test.sample
          ? {
              index,
              sample: true,
              input: test.input,
              expected: test.expected ?? undefined,
              actual: output.stdout,
              message: output.stderr.slice(0, MAX_MESSAGE_CHARS) || undefined,
            }
          : { index, sample: false };
      }
      if (failed && grading.stopAtFirstFailure) break;
    }

    if (stopped) return toResult("stopped", compile, runs);
    return toResult("ok", compile, runs, {
      grading: {
        verdict,
        passed,
        total: grading.tests.length,
        timeMs: Math.max(0, ...runs.map((r) => r.usage.cpuMs)),
        memoryBytes: Math.max(0, ...runs.map((r) => r.usage.memoryBytes)),
        ...(failed && { failed }),
      },
    });
  }

  async function compileAndRun(): Promise<RunResult> {
    const boxId = freeBoxes.pop();
    if (boxId === undefined) throw new LabUnavailableError("No free sandbox");
    try {
      // A box left over from a crashed worker is cleared first.
      await isolate(boxId, "--cleanup");
      const dir = join(await isolate(boxId, "--init"), "box");
      for (const file of job.files) {
        const target = join(dir, file.path);
        await mkdir(dirname(target), { recursive: true });
        await writeFile(target, file.content);
      }

      let compile: StageReport | undefined;
      // An interactive run prints compiler errors in the terminal; a graded one reports them.
      let compilerOutput = "";
      if (toolchain.compile && !stopped) {
        io.onStage("compile");
        compile = await runStage(
          boxId,
          toolchain.compile(job),
          limits.compileTimeoutMs,
          limits.compileTimeoutMs,
          "",
          job.grading
            ? (_stream, text) => {
                compilerOutput += text;
              }
            : io.onOutput,
        );
      }
      if (stopped) return toResult("stopped", compile, []);
      if (compile && (compile.status || compile.outputLimit)) {
        return compileFailed(compile, compilerOutput);
      }
      return job.grading
        ? await runTests(boxId, compile, job.grading)
        : await runInteractive(boxId, compile);
    } finally {
      // Best effort: the next run in this box cleans it up anyway.
      await isolate(boxId, "--cleanup").catch(() => {});
      freeBoxes.push(boxId);
    }
  }

  return {
    result: compileAndRun(),
    write(data) {
      if (inputEnded) return;
      if (live && current) current.stdin?.write(data);
      else pendingStdin.push(data);
    },
    endInput() {
      if (inputEnded) return;
      inputEnded = true;
      if (live && current) current.stdin?.end();
    },
    stop() {
      stopped = true;
      // isolate kills the whole box when it is terminated.
      current?.kill("SIGTERM");
    },
  };
}
