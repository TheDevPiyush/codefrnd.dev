"use client";

import type { RunRequest } from "@codefrnd/shared";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState, type RefObject } from "react";
import { outcomeNotice, type TerminalHandle, type TerminalStatus } from "@/components/ide/terminal";
import { ApiError } from "@/lib/api";
import { activityQuery } from "@/lib/queries";
import { startRun } from "@/lib/runners/pick";
import type { RunHandle } from "@/lib/runners/types";

/**
 * An interactive run in a terminal panel: starts it (in the browser or on the lab), streams its
 * output, sends typed lines and stops it. Leaving the page ends the run.
 */
export function useLabRun(terminal: RefObject<TerminalHandle | null>) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<TerminalStatus>({ state: "idle" });
  const handle = useRef<RunHandle | null>(null);
  const runAbort = useRef<AbortController | null>(null);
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
    setStatus({ state: "queued" });
    const controller = new AbortController();
    runAbort.current = controller;
    const current = startRun(
      request,
      {
        onStatus: (state) => setStatus({ state }),
        onOutput: (stream, data) => terminal.current?.write(data, stream),
        onNotice: (text, tone) => terminal.current?.notice(text, tone),
      },
      controller.signal,
    );
    handle.current = current;
    terminal.current?.notice(
      `Running ${request.entryPath} ${current.location === "browser" ? "in your browser" : "on the server"}`,
      "muted",
    );
    try {
      const result = await current.result;
      setStatus({ state: "finished", result });
      void queryClient.invalidateQueries({ queryKey: activityQuery.queryKey });
      const { text, tone } = outcomeNotice(result);
      terminal.current?.notice(text, tone);
    } catch (err) {
      if (controller.signal.aborted) return;
      fail(err instanceof ApiError ? err.message : "Couldn't reach the code runner.");
    } finally {
      handle.current = null;
    }
  }

  return {
    status,
    isRunning,
    run,
    fail,
    sendInput: (line: string) => handle.current?.sendInput(line),
    endInput: () => handle.current?.endInput(),
    stop: () => handle.current?.stop(),
  };
}
