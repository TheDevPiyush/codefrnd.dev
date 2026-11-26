import { LAB_LIMITS, type LanguageId, type RunResult } from "@codefrnd/shared";
import { apiFetch } from "@/lib/api";
import type { StartRun } from "@/lib/runners/types";
import {
  createInputBuffer,
  inputWriter,
  type RunMessage,
  type WorkerMessage,
} from "@/lib/runners/workers/protocol";

/** The runtime couldn't load (offline, blocked, too old a browser); the run belongs on the server. */
export class BrowserRuntimeUnavailable extends Error {}

const WORKERS: Partial<Record<LanguageId, { name: string; create: () => Worker }>> = {
  python: {
    name: "Python",
    create: () =>
      new Worker(new URL("./workers/python.worker.ts", import.meta.url), { type: "module" }),
  },
};

export const BROWSER_LANGUAGES = Object.keys(WORKERS) as LanguageId[];

// Protection only, not a score. Waiting for input doesn't count towards the run time.
const LIMITS = {
  runTimeoutMs: 10_000,
  sessionTimeoutMs: 300_000,
  compileTimeoutMs: 0,
  memoryMb: 0,
};
const CLOCK_TICK_MS = 250;

// A worker that finished its last run normally is kept for the next one, so only the first run
// pays for loading the runtime. Stop and timeouts end the worker instead.
const idleWorkers = new Map<LanguageId, Worker>();

export const startBrowserRun: StartRun = (request, handlers, signal) => {
  const runtime = WORKERS[request.language];
  if (!runtime) throw new Error(`${request.language} can't run in the browser`);
  const worker = idleWorkers.get(request.language) ?? runtime.create();
  idleWorkers.delete(request.language);

  const inputBuffer = createInputBuffer();
  const input = inputWriter(inputBuffer);
  if (request.stdin) input.push(request.stdin);
  let started = false;
  let startedAt = 0;
  let busyMs = 0;
  let busySince: number | null = null;
  let outputChars = 0;
  let clock: ReturnType<typeof setInterval> | undefined;
  let settle: ((result: RunResult) => void) | null = null;

  const result = new Promise<RunResult>((resolve, reject) => {
    settle = resolve;

    worker.onmessage = ({ data: message }: MessageEvent<WorkerMessage>) => {
      switch (message.type) {
        case "loading":
          handlers.onNotice?.(`Loading ${runtime.name}…`, "muted");
          break;
        case "load-failed":
          end();
          reject(new BrowserRuntimeUnavailable(message.message));
          break;
        case "started":
          started = true;
          startedAt = busySince = performance.now();
          clock = setInterval(checkTime, CLOCK_TICK_MS);
          handlers.onStatus?.("running");
          break;
        case "output": {
          const room = LAB_LIMITS.maxOutputBytes - outputChars;
          handlers.onOutput?.(message.stream, message.data.slice(0, room));
          outputChars += message.data.length;
          if (outputChars > LAB_LIMITS.maxOutputBytes) finish("output_limit");
          break;
        }
        case "input-wanted":
          if (busySince !== null) busyMs += performance.now() - busySince;
          busySince = null;
          input.want();
          if (!input.waiting) busySince = performance.now();
          break;
        case "exit":
          finish(message.code === 0 ? "ok" : "runtime_error", message.code, true);
          break;
        case "crashed":
          finish("error", null, false, `${runtime.name} stopped unexpectedly: ${message.message}`);
          break;
      }
    };
    worker.onerror = (event) => {
      event.preventDefault();
      if (started) finish("error", null, false, `${runtime.name} stopped unexpectedly.`);
      else {
        end();
        reject(new BrowserRuntimeUnavailable(event.message));
      }
    };
  });

  function checkTime() {
    const now = performance.now();
    const busy = busyMs + (busySince === null ? 0 : now - busySince);
    if (busy > LIMITS.runTimeoutMs) finish("timeout");
    else if (now - startedAt > LIMITS.sessionTimeoutMs) finish("session_timeout");
  }

  function end(keepWorker = false) {
    clearInterval(clock);
    signal.removeEventListener("abort", onAbort);
    worker.onmessage = worker.onerror = null;
    if (keepWorker) idleWorkers.set(request.language, worker);
    else worker.terminate();
  }

  function finish(
    outcome: RunResult["outcome"],
    exitCode: number | null = null,
    keepWorker = false,
    message?: string,
  ) {
    const resolve = settle;
    if (!resolve) return;
    settle = null;
    end(keepWorker);
    const runResult: RunResult = {
      outcome,
      exitCode,
      signal: null,
      durationMs: started ? Math.round(performance.now() - startedAt) : 0,
      usage: null,
      limits: LIMITS,
      message,
    };
    // Like the lab's results consumer: the streak is saved before the run counts as finished.
    if (started && outcome !== "error") {
      void apiFetch<void>("/activity/runs", { method: "POST" })
        .catch(() => {})
        .finally(() => resolve(runResult));
    } else {
      resolve(runResult);
    }
  }

  function afterInput() {
    if (started && busySince === null && !input.waiting) busySince = performance.now();
  }

  const onAbort = () => finish("stopped");
  signal.addEventListener("abort", onAbort);

  worker.postMessage({
    type: "run",
    files: request.files,
    entryPath: request.entryPath,
    input: inputBuffer,
  } satisfies RunMessage);

  return {
    location: "browser",
    result,
    sendInput(line) {
      input.push(line);
      afterInput();
    },
    endInput() {
      input.end();
      afterInput();
    },
    stop: () => finish("stopped"),
  };
};
