import { LANGUAGES, type RunJob, type RunResult, type RunUsage } from "@codefrnd/shared";
import { env } from "./env";

/** The runner itself is unreachable or broken; the job is retried. User-code failures are results, not errors. */
export class LabUnavailableError extends Error {}

type Stage = "compile" | "run";
type Stream = "stdout" | "stderr";

/** Exit event of our patched Piston (lab/piston): the sandbox verdict and usage for one stage. */
interface PistonExit {
  stage: Stage;
  code: number | null;
  signal: string | null;
  /** isolate status: TO = time limit, OL/EL = output limit, ST = stopped, RE = runtime error. */
  status: string | null;
  message: string | null;
  memory: number | null;
  cpu_time: number | null;
  wall_time: number | null;
}

type PistonMessage =
  | { type: "runtime" }
  | { type: "stage"; stage: Stage }
  | { type: "data"; stream: Stream; data: string }
  | ({ type: "exit" } & PistonExit)
  | { type: "error"; message: string };

export interface RunIo {
  onStage(stage: Stage): void;
  onOutput(stream: Stream, data: string): void;
}

export interface Execution {
  result: Promise<RunResult>;
  write(data: string): void;
  stop(): void;
}

// isolate reports being stopped on the program's stderr; the terminal shows "Stopped" instead.
const KEEPER_NOISE = /Sandbox keeper received fatal signal \d+\n?/g;

function usageOf(exits: PistonExit[]): RunUsage | null {
  if (exits.length === 0) return null;
  return {
    cpuMs: Math.round(exits.reduce((sum, exit) => sum + (exit.cpu_time ?? 0), 0)),
    wallMs: Math.round(exits.reduce((sum, exit) => sum + (exit.wall_time ?? 0), 0)),
    memoryBytes: Math.max(...exits.map((exit) => exit.memory ?? 0)),
  };
}

const failed = (message: string, durationMs = 0): RunResult => ({
  outcome: "error",
  message,
  exitCode: null,
  signal: null,
  durationMs,
  usage: null,
});

/** Runs a job over Piston's interactive WebSocket, streaming output and accepting stdin. */
export function execute(job: RunJob, io: RunIo): Execution {
  const language = LANGUAGES[job.language];
  const { limits } = job;
  const memoryLimitBytes = limits.memoryMb * 1024 * 1024;
  const entry = job.files.find((file) => file.path === job.entryPath);
  if (!entry) {
    return {
      result: Promise.resolve(failed(`Entry file "${job.entryPath}" doesn't exist`)),
      write() {},
      stop() {},
    };
  }

  // Piston runs the first file, so the entry file goes first.
  const files = [entry, ...job.files.filter((file) => file !== entry)].map((file) => ({
    name: file.path,
    content: file.content,
  }));

  const url = new URL("/api/v2/connect", env.PISTON_URL);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  const ws = new WebSocket(url);
  const send = (message: object) => {
    if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(message));
  };

  let stage: Stage | null = null;
  let accepted = false;
  let stopRequested = false;
  let rejection: string | null = null;
  const exits: Partial<Record<Stage, PistonExit>> = {};
  // Input typed before the program starts must not reach the compiler.
  const pendingStdin: string[] = job.stdin ? [job.stdin] : [];
  const startedAt = performance.now();

  const result = new Promise<RunResult>((resolve, reject) => {
    const deadline = setTimeout(
      () => {
        ws.close();
      },
      limits.compileTimeoutMs + limits.sessionTimeoutMs + 15_000,
    );

    ws.onopen = () => {
      send({
        type: "init",
        language: language.pistonLanguage,
        version: "*",
        files,
        run_timeout: limits.sessionTimeoutMs,
        run_cpu_time: limits.runTimeoutMs,
        run_memory_limit: memoryLimitBytes,
        compile_timeout: limits.compileTimeoutMs,
        compile_cpu_time: limits.compileTimeoutMs,
        compile_memory_limit: memoryLimitBytes,
      });
    };

    ws.onmessage = (event) => {
      const message = JSON.parse(String(event.data)) as PistonMessage;
      switch (message.type) {
        case "runtime":
          accepted = true;
          if (stopRequested) send({ type: "signal", signal: "SIGKILL" });
          break;
        case "stage":
          stage = message.stage;
          io.onStage(message.stage);
          if (stage === "run") {
            for (const data of pendingStdin.splice(0))
              send({ type: "data", stream: "stdin", data });
          }
          break;
        case "data": {
          const data = message.data.replace(KEEPER_NOISE, "");
          if (data) io.onOutput(message.stream, data);
          break;
        }
        case "exit":
          exits[message.stage] = message;
          break;
        case "error":
          rejection = message.message;
          break;
      }
    };

    ws.onclose = () => {
      clearTimeout(deadline);
      const durationMs = Math.round(performance.now() - startedAt);
      if (rejection !== null) {
        resolve(
          failed(
            rejection.includes("runtime is unknown")
              ? `${language.label} isn't installed on this runner yet`
              : rejection,
            durationMs,
          ),
        );
      } else if (!accepted && stopRequested) {
        resolve({ ...failed("", durationMs), outcome: "stopped", message: undefined });
      } else if (!accepted) {
        reject(new LabUnavailableError("Piston connection closed before the job started"));
      } else {
        resolve(toResult(exits, durationMs));
      }
    };
  });

  function toResult({ compile, run }: Partial<Record<Stage, PistonExit>>, durationMs: number) {
    const last = run ?? compile;
    if (!last) return failed("The code runner stopped unexpectedly.", durationMs);

    const verdict = (outcome: RunResult["outcome"], message?: string): RunResult => ({
      outcome,
      message,
      exitCode: last.code,
      signal: last.signal,
      durationMs,
      usage: usageOf([compile, run].filter((exit) => exit !== undefined)),
      limits: {
        runTimeoutMs: limits.runTimeoutMs,
        sessionTimeoutMs: limits.sessionTimeoutMs,
        compileTimeoutMs: limits.compileTimeoutMs,
        memoryMb: limits.memoryMb,
      },
    });

    if (last.status === "ST") return verdict("stopped");
    if (!run) {
      if (compile?.code === 0) return failed("The code runner stopped unexpectedly.", durationMs);
      return verdict(
        "compile_error",
        compile?.status === "TO" ? "Compiling took longer than allowed." : undefined,
      );
    }
    if (run.status === "TO") {
      return verdict(run.message?.includes("wall clock") ? "session_timeout" : "timeout");
    }
    if (run.status === "OL" || run.status === "EL") return verdict("output_limit");
    // The cgroup OOM killer sends SIGKILL (exit 137) once usage reaches the cap.
    if (run.code === 137 && (run.memory ?? 0) >= memoryLimitBytes * 0.95) {
      return verdict("memory_limit");
    }
    return verdict(run.code === 0 ? "ok" : "runtime_error");
  }

  return {
    result,
    write(data) {
      if (stage === "run") send({ type: "data", stream: "stdin", data });
      else pendingStdin.push(data);
    },
    stop() {
      stopRequested = true;
      // Piston only takes signals once the job is initialised; closing the socket kills it too.
      if (accepted) send({ type: "signal", signal: "SIGKILL" });
      else ws.close();
    },
  };
}
