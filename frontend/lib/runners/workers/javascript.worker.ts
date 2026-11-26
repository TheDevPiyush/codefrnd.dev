import { transform } from "sucrase";
import { format, formatArgs } from "@/lib/runners/workers/inspect";
import {
  inputReader,
  outputBatcher,
  type RunMessage,
  type WorkerMessage,
} from "@/lib/runners/workers/protocol";

/**
 * Runs a JavaScript or TypeScript project like `bun run <entry>` on the lab: CommonJS and ES
 * modules across the project's files, console output formatted as Bun prints it, and the Node
 * APIs programs use for input (fs.readFileSync(0), readline, process.stdin, prompt). Each run gets
 * a fresh worker, so globals never leak between runs.
 */

const BOX = "/box/";
const EXTENSIONS = [".ts", ".js", ".mjs", ".cjs", ".mts", ".cts", ".json"];

const post = (message: WorkerMessage) => self.postMessage(message);
const output = outputBatcher(post);

class ExitSignal {}

let exited = false;

function exit(code: number) {
  if (exited) return;
  exited = true;
  output.flush();
  post({ type: "exit", code });
}

function describeError(error: unknown) {
  if (!(error instanceof Error)) return `error: ${format(error)}`;
  const frames = (error.stack ?? "")
    .split("\n")
    .filter((line) => line.includes(BOX))
    .map((line) => `    ${line.trim()}`);
  return [`${error.name}: ${error.message}`, ...frames].join("\n");
}

function fail(error: unknown) {
  if (error instanceof ExitSignal || exited) return;
  output.write("stderr", `${describeError(error)}\n`);
  exit(1);
}

function dirname(path: string) {
  return path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "";
}

function normalize(path: string) {
  const parts: string[] = [];
  for (const part of path.split("/")) {
    if (part === "..") parts.pop();
    else if (part && part !== ".") parts.push(part);
  }
  return parts.join("/");
}

self.onmessage = ({ data }: MessageEvent<RunMessage>) => run(data);

function run({ files, entryPath, input }: RunMessage) {
  const sources = new Map(files.map((file) => [normalize(file.path), file.content]));
  const projectPath = (path: string) =>
    normalize(path.startsWith(BOX) ? path.slice(BOX.length) : path);

  // ---- Input: one byte stream shared by blocking reads and event-style listeners.
  const reader = inputReader(input, () => {
    output.flush();
    post({ type: "input-wanted" });
  });
  const decoder = new TextDecoder();
  let buffered = "";
  let inputEnded = false;

  function readSync() {
    if (inputEnded) return false;
    const chunk = new Uint8Array(4096);
    const count = reader.read(chunk);
    if (count === 0) {
      inputEnded = true;
      buffered += decoder.decode();
      return false;
    }
    buffered += decoder.decode(chunk.subarray(0, count), { stream: true });
    return true;
  }

  function readAllSync() {
    while (readSync());
    const all = buffered;
    buffered = "";
    return all;
  }

  function readLineSync(): string | null {
    while (!buffered.includes("\n") && readSync());
    if (!buffered) return null;
    const end = buffered.indexOf("\n");
    const line = end === -1 ? buffered : buffered.slice(0, end);
    buffered = end === -1 ? "" : buffered.slice(end + 1);
    return line;
  }

  // Event-style input: whoever listens gets chunks as they are typed, and "end" at Ctrl+D.
  type InputListener = { data(text: string): void; end(): void };
  const inputListeners = new Set<InputListener>();
  let waitingForInput = false;

  async function feedInput() {
    let text = buffered;
    buffered = "";
    if (!text && !inputEnded) {
      waitingForInput = true;
      const chunk = await reader.readAsync();
      waitingForInput = false;
      if (exited) return;
      if (chunk) text = decoder.decode(chunk, { stream: true });
      else {
        inputEnded = true;
        text = decoder.decode();
      }
    }
    guard(() => {
      for (const listener of [...inputListeners]) {
        if (text) listener.data(text);
        if (inputEnded) listener.end();
      }
    });
  }

  // ---- Timers, tracked so the program can finish when nothing is left to do, like Node.
  const timers = new Set<ReturnType<typeof setTimeout>>();
  const nativeSetTimeout = globalThis.setTimeout.bind(globalThis);
  const nativeSetInterval = globalThis.setInterval.bind(globalThis);
  const nativeClearTimeout = globalThis.clearTimeout.bind(globalThis);
  const nativeClearInterval = globalThis.clearInterval.bind(globalThis);

  function guard(callback: () => void) {
    try {
      callback();
    } catch (err) {
      fail(err);
    } finally {
      checkIdle();
    }
  }

  let idleCheckQueued = false;
  function checkIdle() {
    if (idleCheckQueued || exited) return;
    idleCheckQueued = true;
    nativeSetTimeout(() => {
      idleCheckQueued = false;
      if (exited) return;
      if (inputListeners.size) {
        if (!waitingForInput) void feedInput().then(checkIdle);
      } else if (timers.size === 0) {
        // One more turn first: a rejected promise nobody handled is reported in its own task.
        nativeSetTimeout(() => {
          if (timers.size === 0 && inputListeners.size === 0) {
            exit(typeof process.exitCode === "number" ? process.exitCode : 0);
          }
        }, 0);
      }
    }, 0);
  }

  Object.assign(globalThis, {
    setTimeout(callback: (...args: unknown[]) => void, ms?: number, ...args: unknown[]) {
      const id = nativeSetTimeout(() => {
        timers.delete(id);
        guard(() => callback(...args));
      }, ms);
      timers.add(id);
      return id;
    },
    setInterval(callback: (...args: unknown[]) => void, ms?: number, ...args: unknown[]) {
      const id = nativeSetInterval(() => guard(() => callback(...args)), ms);
      timers.add(id);
      return id;
    },
    setImmediate(callback: (...args: unknown[]) => void, ...args: unknown[]) {
      return globalThis.setTimeout(callback, 0, ...args);
    },
    clearTimeout(id: ReturnType<typeof setTimeout>) {
      timers.delete(id);
      nativeClearTimeout(id);
      checkIdle();
    },
    clearInterval(id: ReturnType<typeof setInterval>) {
      timers.delete(id);
      nativeClearInterval(id);
      checkIdle();
    },
  });
  Object.assign(globalThis, { clearImmediate: globalThis.clearTimeout });

  self.addEventListener("unhandledrejection", (event) => {
    event.preventDefault();
    fail(event.reason);
  });

  // ---- The Node and Bun globals programs use.
  const write = (stream: "stdout" | "stderr") => (data: unknown) => {
    if (!exited) output.write(stream, String(data));
    return true;
  };

  const stdin = {
    isTTY: false,
    fd: 0,
    setEncoding: () => stdin,
    resume: () => stdin,
    pause: () => stdin,
    on(event: string, callback: (text?: string) => void) {
      if (event === "data" || event === "end" || event === "close") {
        const listener: InputListener = {
          data: (text) => event === "data" && callback(text),
          end: () => {
            inputListeners.delete(listener);
            if (event !== "data") callback();
          },
        };
        inputListeners.add(listener);
        checkIdle();
      }
      return stdin;
    },
    once(event: string, callback: (text?: string) => void) {
      return stdin.on(event, callback);
    },
    removeAllListeners() {
      inputListeners.clear();
      checkIdle();
      return stdin;
    },
    async *[Symbol.asyncIterator]() {
      const chunks: string[] = [];
      let wake = () => {};
      let done = false;
      const listener: InputListener = {
        data: (text) => {
          chunks.push(text);
          wake();
        },
        end: () => {
          done = true;
          inputListeners.delete(listener);
          wake();
        },
      };
      inputListeners.add(listener);
      checkIdle();
      while (true) {
        if (chunks.length) yield chunks.shift()!;
        else if (done) return;
        else await new Promise<void>((resolve) => (wake = resolve));
      }
    },
  };

  const process = {
    argv: ["bun", BOX + entryPath],
    env: {} as Record<string, string>,
    platform: "linux",
    exitCode: undefined as number | undefined,
    stdout: { isTTY: false, write: write("stdout") },
    stderr: { isTTY: false, write: write("stderr") },
    stdin,
    cwd: () => BOX.slice(0, -1),
    nextTick: (callback: (...args: unknown[]) => void, ...args: unknown[]) =>
      queueMicrotask(() => guard(() => callback(...args))),
    hrtime: Object.assign(
      (previous?: [number, number]) => {
        const now = performance.now() * 1e6;
        const time: [number, number] = [Math.floor(now / 1e9), Math.floor(now % 1e9)];
        return previous ? [time[0] - previous[0], time[1] - previous[1]] : time;
      },
      { bigint: () => BigInt(Math.floor(performance.now() * 1e6)) },
    ),
    exit(code?: number) {
      exit(code ?? (typeof process.exitCode === "number" ? process.exitCode : 0));
      throw new ExitSignal();
    },
    on: () => process,
  };

  const log =
    (stream: "stdout" | "stderr") =>
    (...args: unknown[]) =>
      write(stream)(`${formatArgs(args)}\n`);

  Object.assign(globalThis, {
    process,
    global: globalThis,
    prompt(message = "") {
      if (message) write("stdout")(`${message} `);
      return readLineSync();
    },
    console: {
      ...console,
      log: log("stdout"),
      info: log("stdout"),
      debug: log("stdout"),
      dir: (value: unknown) => write("stdout")(`${format(value)}\n`),
      table: log("stdout"),
      error: log("stderr"),
      warn: log("stderr"),
      trace: log("stderr"),
    },
  });

  function readline() {
    function createInterface(promises: boolean) {
      return () => {
        let partial = "";
        let closed = false;
        const handlers: Record<string, ((line?: string) => void)[]> = {};
        const questions: ((answer: string) => void)[] = [];
        // Lines nobody is waiting for yet wait for the next question() or "line" handler, so
        // input given all at once (Run examples, pasted text) isn't lost between questions.
        const unclaimed: string[] = [];
        const emit = (event: string, line?: string) => {
          for (const handler of handlers[event] ?? []) handler(line);
        };
        const deliver = (line: string) => {
          const answer = questions.shift();
          if (answer) answer(line);
          else if (handlers.line?.length) emit("line", line);
          else unclaimed.push(line);
        };
        const listener: InputListener = {
          data(text) {
            const lines = (partial + text).split("\n");
            partial = lines.pop()!;
            for (const line of lines) deliver(line.replace(/\r$/, ""));
          },
          end() {
            if (partial) deliver(partial);
            partial = "";
            rl.close();
          },
        };
        inputListeners.add(listener);
        checkIdle();

        const rl = {
          on(event: string, handler: (line?: string) => void) {
            (handlers[event] ??= []).push(handler);
            if (event === "line") for (const line of unclaimed.splice(0)) handler(line);
            return rl;
          },
          once(event: string, handler: (line?: string) => void) {
            return rl.on(event, handler);
          },
          question(query: string, callback?: (answer: string) => void) {
            write("stdout")(query);
            const waiting = unclaimed.shift();
            if (promises || !callback) {
              return waiting === undefined
                ? new Promise<string>((resolve) => questions.push(resolve))
                : Promise.resolve(waiting);
            }
            if (waiting === undefined) questions.push(callback);
            else queueMicrotask(() => guard(() => callback(waiting)));
          },
          setPrompt: () => {},
          prompt: () => {},
          write: (data: string) => write("stdout")(data),
          close() {
            if (closed) return;
            closed = true;
            inputListeners.delete(listener);
            emit("close");
            checkIdle();
          },
          async *[Symbol.asyncIterator]() {
            const lines: string[] = [];
            let wake = () => {};
            rl.on("line", (line) => {
              lines.push(line!);
              wake();
            });
            rl.on("close", () => wake());
            while (true) {
              if (lines.length) yield lines.shift()!;
              else if (closed) return;
              else await new Promise<void>((resolve) => (wake = resolve));
            }
          },
        };
        return rl;
      };
    }
    return {
      createInterface: createInterface(false),
      promises: { createInterface: createInterface(true) },
    };
  }

  const fs = {
    readFileSync(path: number | string) {
      if (path === 0 || path === "/dev/stdin") return readAllSync();
      const content = sources.get(projectPath(String(path)));
      if (content === undefined) {
        throw Object.assign(new Error(`ENOENT: no such file or directory, open '${path}'`), {
          code: "ENOENT",
        });
      }
      return content;
    },
    writeFileSync(path: string, data: unknown) {
      sources.set(projectPath(path), String(data));
    },
    existsSync: (path: string) => sources.has(projectPath(path)),
  };

  const builtins: Record<string, unknown> = {
    fs,
    readline: readline(),
    "readline/promises": readline().promises,
    process,
    util: {
      format: (...args: unknown[]) => formatArgs(args),
      inspect: (value: unknown) => format(value),
    },
  };

  // ---- Modules: each file is compiled once and run as CommonJS, like Bun does for require().
  const modules = new Map<string, { exports: unknown }>();

  function resolve(from: string, specifier: string) {
    const base = normalize(specifier.startsWith("/") ? specifier : `${dirname(from)}/${specifier}`);
    const candidates = [base, ...EXTENSIONS.map((ext) => base + ext)];
    candidates.push(...EXTENSIONS.map((ext) => `${base}/index${ext}`));
    // TypeScript projects import "./utils.js" for a utils.ts file.
    if (/\.js$/.test(base)) candidates.push(base.replace(/\.js$/, ".ts"));
    return candidates.find((candidate) => sources.has(candidate));
  }

  function compile(path: string, isEntry: boolean) {
    const source = sources.get(path)!;
    // Strict mode everywhere, like Bun: `x = 5` without a declaration is a ReferenceError.
    const { code } = transform(source, {
      transforms: /\.[mc]?ts$/.test(path) ? ["typescript", "imports"] : ["imports"],
      filePath: BOX + path,
    });
    const wrapper = `(${isEntry ? "async " : ""}function (exports, require, module, __filename, __dirname) {${code}\n})\n//# sourceURL=${BOX}${path}`;
    return (0, eval)(wrapper) as (...args: unknown[]) => unknown;
  }

  function requireFrom(from: string) {
    return (specifier: string) => {
      const name = specifier.replace(/^node:/, "");
      if (name in builtins) return builtins[name];
      const path =
        specifier.startsWith(".") || specifier.startsWith("/")
          ? resolve(from, specifier)
          : undefined;
      if (!path) throw new Error(`Cannot find module '${specifier}' from '${BOX}${from}'`);
      return load(path, false).exports;
    };
  }

  function load(path: string, isEntry: boolean) {
    const cached = modules.get(path);
    if (cached) return { exports: cached.exports, done: undefined };
    const record = { exports: {} as unknown };
    modules.set(path, record);
    if (path.endsWith(".json")) {
      record.exports = JSON.parse(sources.get(path)!);
      return { exports: record.exports, done: undefined };
    }
    const done = compile(path, isEntry).call(
      record.exports,
      record.exports,
      requireFrom(path),
      record,
      BOX + path,
      BOX + dirname(path),
    );
    return { exports: record.exports, done };
  }

  post({ type: "started" });
  void (async () => {
    try {
      const entry = normalize(entryPath);
      if (!sources.has(entry)) throw new Error(`Module not found "${BOX}${entry}"`);
      await load(entry, true).done;
    } catch (err) {
      // sucrase reports syntax errors as "Error transforming <file>: <message> (<line>:<column>)".
      const syntax =
        err instanceof Error &&
        /^Error transforming (\S+): (.*) \((\d+):(\d+)\)$/.exec(err.message);
      if (syntax) {
        const [, file, message, line, column] = syntax;
        output.write("stderr", `${file}:${line}:${column}\nSyntaxError: ${message}\n`);
        exit(1);
      } else {
        fail(err);
      }
      return;
    }
    checkIdle();
  })();
}
