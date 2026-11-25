"use client";

import type { RunRequest } from "@codefrnd/shared";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState, type RefObject } from "react";
import { toast } from "sonner";
import { outcomeNotice, type TerminalHandle, type TerminalStatus } from "@/components/ide/terminal";
import { ApiError } from "@/lib/api";
import { runCode, sendStdin, stopRun } from "@/lib/lab";
import { activityQuery } from "@/lib/queries";

/**
 * An interactive run in a terminal panel: starts it, streams its output, sends typed lines and
 * stops it. Leaving the page closes the stream, which lets the runner stop the program.
 */
export function useLabRun(terminal: RefObject<TerminalHandle | null>) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<TerminalStatus>({ state: "idle" });
  const runId = useRef<string | null>(null);
  const runAbort = useRef<AbortController | null>(null);
  // Lines typed in the terminal are sent one after another so they reach the program in order.
  const stdinQueue = useRef(Promise.resolve());
  const isRunning =
    status.state === "queued" || status.state === "compiling" || status.state === "running";

  useEffect(() => () => runAbort.current?.abort(), []);

  function fail(message: string) {
    setStatus({ state: "failed", message });
    terminal.current?.notice(message, "error");
  }

  async function run(request: RunRequest) {
    if (isRunning) return;
    terminal.current?.reset();
    terminal.current?.notice(`Running ${request.entryPath}`, "muted");
    setStatus({ state: "queued" });
    const controller = new AbortController();
    runAbort.current = controller;
    try {
      const result = await runCode(
        request,
        {
          onStart: (id) => (runId.current = id),
          onStatus: (state) => setStatus({ state }),
          onOutput: (stream, data) => terminal.current?.write(data, stream),
        },
        controller.signal,
      );
      setStatus({ state: "finished", result });
      void queryClient.invalidateQueries({ queryKey: activityQuery.queryKey });
      const { text, tone } = outcomeNotice(result);
      terminal.current?.notice(text, tone);
    } catch (err) {
      if (controller.signal.aborted) return;
      fail(err instanceof ApiError ? err.message : "Couldn't reach the code runner.");
    } finally {
      runId.current = null;
    }
  }

  function sendInput(line: string) {
    const id = runId.current;
    if (!id) return;
    stdinQueue.current = stdinQueue.current.then(() =>
      sendStdin(id, line).catch((err: unknown) => {
        if (err instanceof ApiError && err.status === 409) return;
        terminal.current?.notice(
          err instanceof ApiError ? err.message : "Couldn't send your input",
          "error",
        );
      }),
    );
  }

  function stop() {
    const id = runId.current;
    if (!id) return;
    stopRun(id).catch(() => toast.error("Couldn't stop the program"));
  }

  return { status, isRunning, run, fail, sendInput, stop };
}
