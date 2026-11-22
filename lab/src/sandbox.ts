import { LAB_LIMITS, type RunJob, type RunResult, type RunUsage } from "@codefrnd/shared";
import { execFile, spawn, type ChildProcess } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { constants, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { promisify } from "node:util";
import { env } from "./env";
import { TOOLCHAINS } from "./languages";

/** The sandbox itself failed (not the user's code); the job is retried. */
export class LabUnavailableError extends Error {}

type Stage = "compile" | "run";
type Stream = "stdout" | "stderr";

export interface RunIo {
  onStage(stage: Stage): void;
  onOutput(stream: Stream, data: string): void;
}

export interface Execution {
  result: Promise<RunResult>;
  write(data: string): void;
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

/** Compiles and runs a job in an isolate box, streaming its output and taking stdin live. */
export function execute(job: RunJob, io: RunIo): Execution {
  const toolchain = TOOLCHAINS[job.language];
  const { limits } = job;
  const startedAt = performance.now();
  let stage: Stage | null = null;
  let current: ChildProcess | null = null;
  let stopped = false;
  // Input typed while compiling waits for the program.
  const pendingStdin: string[] = job.stdin ? [job.stdin] : [];

  function runStage(boxId: number, name: Stage, command: string[], cpuMs: number, wallMs: number) {
    stage = name;
    io.onStage(name);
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
    if (name === "run") for (const data of pendingStdin.splice(0)) child.stdin.write(data);
    else child.stdin.end();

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
        if (text) io.onOutput(stream, text);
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
        readFile(metaFile, "utf8").then(
          (text) => {
            resolve({ ...parseMeta(text), outputLimit });
          },
          (err: unknown) => {
            reject(new LabUnavailableError(`isolate left no report: ${String(err)}`));
          },
        );
      });
    });
  }

  function toResult(compile: StageReport | undefined, run: StageReport | undefined): RunResult {
    const last = run ?? compile;
    const stages = [compile, run].filter((report) => report !== undefined);
    const verdict = (outcome: RunResult["outcome"], message?: string): RunResult => ({
      outcome,
      message,
      exitCode: last?.exitCode ?? null,
      signal: last?.signal ?? null,
      durationMs: Math.round(performance.now() - startedAt),
      usage: last
        ? {
            cpuMs: stages.reduce((sum, report) => sum + report.usage.cpuMs, 0),
            wallMs: stages.reduce((sum, report) => sum + report.usage.wallMs, 0),
            memoryBytes: last.usage.memoryBytes,
          }
        : null,
      limits: {
        runTimeoutMs: limits.runTimeoutMs,
        sessionTimeoutMs: limits.sessionTimeoutMs,
        compileTimeoutMs: limits.compileTimeoutMs,
        memoryMb: limits.memoryMb,
      },
    });

    if (stopped) return verdict("stopped");
    if (last?.status === "XX") throw new LabUnavailableError(`isolate: ${last.message}`);
    if (last?.outputLimit) return verdict("output_limit");
    if (!run) {
      if (compile?.status === "TO") return verdict("compile_error", "Compiling took too long.");
      if (compile?.oomKilled) return verdict("compile_error", "Compiling ran out of memory.");
      return verdict("compile_error");
    }
    if (run.oomKilled) return verdict("memory_limit");
    if (run.status === "TO") {
      return verdict(run.message?.includes("wall clock") ? "session_timeout" : "timeout");
    }
    return verdict(run.exitCode === 0 ? "ok" : "runtime_error");
  }

  async function compileAndRun() {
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
      if (toolchain.compile && !stopped) {
        const { compileTimeoutMs } = limits;
        compile = await runStage(
          boxId,
          "compile",
          toolchain.compile(job),
          compileTimeoutMs,
          compileTimeoutMs,
        );
        if (compile.status || compile.outputLimit) return toResult(compile, undefined);
      }
      if (stopped) return toResult(compile, undefined);
      const run = await runStage(
        boxId,
        "run",
        toolchain.run(job),
        limits.runTimeoutMs,
        limits.sessionTimeoutMs,
      );
      return toResult(compile, run);
    } finally {
      // Best effort: the next run in this box cleans it up anyway.
      await isolate(boxId, "--cleanup").catch(() => {});
      freeBoxes.push(boxId);
    }
  }

  return {
    result: compileAndRun(),
    write(data) {
      if (stage === "run" && current) current.stdin?.write(data);
      else pendingStdin.push(data);
    },
    stop() {
      stopped = true;
      // isolate kills the whole box when it is terminated.
      current?.kill("SIGTERM");
    },
  };
}
