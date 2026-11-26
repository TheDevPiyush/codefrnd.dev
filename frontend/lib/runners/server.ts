import { ApiError } from "@/lib/api";
import { runCode, sendStdin, stopRun } from "@/lib/lab";
import type { StartRun } from "@/lib/runners/types";

/** Runs on the lab: the program runs in a sandbox on our servers and streams back over SSE. */
export const startServerRun: StartRun = (request, handlers, signal) => {
  let runId: string | null = null;
  // Input is sent one request after another so lines reach the program in order.
  let inputQueue = Promise.resolve();

  function send(input: { data: string } | { eof: true }) {
    const id = runId;
    if (!id) return;
    inputQueue = inputQueue.then(() =>
      sendStdin(id, input).catch((err: unknown) => {
        // The program finished before the input arrived.
        if (err instanceof ApiError && err.status === 409) return;
        handlers.onNotice?.(
          err instanceof ApiError ? err.message : "Couldn't send your input",
          "error",
        );
      }),
    );
  }

  const result = runCode(request, { ...handlers, onStart: (id) => (runId = id) }, signal).finally(
    () => (runId = null),
  );

  return {
    location: "server",
    result,
    sendInput: (line) => send({ data: line }),
    endInput: () => send({ eof: true }),
    stop() {
      if (runId)
        stopRun(runId).catch(() => handlers.onNotice?.("Couldn't stop the program", "error"));
    },
  };
};
