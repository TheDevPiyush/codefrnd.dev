import { LAB_LIMITS } from "@codefrnd/shared";

/**
 * Page → worker. `input` is all of stdin up front, or a SharedArrayBuffer (see `inputWriter`)
 * that the terminal fills line by line while the program runs.
 */
export interface RunMessage {
  type: "run";
  files: { path: string; content: string }[];
  entryPath: string;
  input: string | SharedArrayBuffer;
}

/** Worker → page. */
export type WorkerMessage =
  | { type: "loading" }
  | { type: "load-failed"; message: string }
  | { type: "started" }
  | { type: "output"; stream: "stdout" | "stderr"; data: string }
  | { type: "input-wanted" }
  | { type: "exit"; code: number }
  /** The runtime itself broke (not the program); the worker can't be reused. */
  | { type: "crashed"; message: string };

// Buffer layout: one Int32 with the length of the waiting input (0 = none, -1 = end of input),
// then the input bytes.
const HEADER_BYTES = 4;
const END_OF_INPUT = -1;
const ASYNC_POLL_MS = 10;

export const createInputBuffer = () =>
  new SharedArrayBuffer(HEADER_BYTES + LAB_LIMITS.maxStdinBytes);

/** The page's side: queues what is typed and hands it over whenever the program asks for input. */
export function inputWriter(buffer: SharedArrayBuffer) {
  const header = new Int32Array(buffer, 0, 1);
  const data = new Uint8Array(buffer, HEADER_BYTES);
  const encoder = new TextEncoder();
  const queue: Uint8Array[] = [];
  let wanted = false;
  let ended = false;

  function deliver() {
    if (!wanted) return;
    if (queue.length) {
      let length = 0;
      while (queue.length && length + queue[0]!.length <= data.length) {
        const chunk = queue.shift()!;
        data.set(chunk, length);
        length += chunk.length;
      }
      if (length === 0) {
        const chunk = queue[0]!;
        data.set(chunk.subarray(0, data.length));
        queue[0] = chunk.subarray(data.length);
        length = data.length;
      }
      Atomics.store(header, 0, length);
    } else if (ended) {
      Atomics.store(header, 0, END_OF_INPUT);
    } else {
      return;
    }
    wanted = false;
    Atomics.notify(header, 0);
  }

  return {
    get waiting() {
      return wanted;
    },
    want() {
      wanted = true;
      deliver();
    },
    push(text: string) {
      if (ended) return;
      queue.push(encoder.encode(text));
      deliver();
    },
    end() {
      ended = true;
      deliver();
    },
  };
}

/**
 * The worker's side. `read` copies into `target` and returns the bytes copied, 0 at end of input;
 * with a shared buffer it asks the page for input and sleeps until it arrives. `readAsync` is the
 * same without blocking the worker, for event-style input (readline, process.stdin).
 */
export function inputReader(input: string | SharedArrayBuffer, onWanted: () => void) {
  let pending = typeof input === "string" ? new TextEncoder().encode(input) : new Uint8Array(0);
  let ended = typeof input === "string";
  const header = typeof input === "string" ? null : new Int32Array(input, 0, 1);

  function take() {
    const length = Atomics.load(header!, 0);
    if (length === END_OF_INPUT) ended = true;
    else pending = new Uint8Array(header!.buffer, HEADER_BYTES, length).slice();
    Atomics.store(header!, 0, 0);
  }

  function copy(target: Uint8Array) {
    const count = Math.min(target.length, pending.length);
    target.set(pending.subarray(0, count));
    pending = pending.subarray(count);
    return count;
  }

  return {
    read(target: Uint8Array) {
      if (pending.length === 0 && !ended && header) {
        onWanted();
        Atomics.wait(header, 0, 0);
        take();
      }
      return copy(target);
    },
    /** All bytes available next, or null at end of input. */
    async readAsync(): Promise<Uint8Array | null> {
      if (pending.length === 0 && !ended && header) {
        onWanted();
        while (Atomics.load(header, 0) === 0) {
          await new Promise((resolve) => setTimeout(resolve, ASYNC_POLL_MS));
        }
        take();
      }
      if (pending.length === 0) return null;
      const chunk = pending;
      pending = new Uint8Array(0);
      return chunk;
    },
  };
}

// Output is posted as it is printed, but a program printing in a tight loop would send a message
// per line; past a few messages per frame, it is batched.
const BATCH_WINDOW_MS = 16;
const MESSAGES_PER_WINDOW = 32;
const MAX_BATCH_CHARS = 8192;

export function outputBatcher(post: (message: WorkerMessage) => void) {
  let pending: { stream: "stdout" | "stderr"; data: string }[] = [];
  let pendingChars = 0;
  let windowStart = 0;
  let messagesInWindow = 0;

  function flush() {
    for (const chunk of pending) post({ type: "output", ...chunk });
    pending = [];
    pendingChars = 0;
  }

  return {
    flush,
    write(stream: "stdout" | "stderr", data: string) {
      if (!data) return;
      const last = pending.at(-1);
      if (last?.stream === stream) last.data += data;
      else pending.push({ stream, data });
      pendingChars += data.length;

      const now = performance.now();
      if (now - windowStart >= BATCH_WINDOW_MS) {
        windowStart = now;
        messagesInWindow = 0;
      }
      if (messagesInWindow < MESSAGES_PER_WINDOW || pendingChars >= MAX_BATCH_CHARS) {
        flush();
        messagesInWindow++;
      }
    },
  };
}
