import type { RunEvent, RunRequest, RunResult, RunStatus, TestOutcome } from "@codefrnd/shared";
import { apiFetch, apiRequest, ApiError } from "@/lib/api";

export interface RunHandlers {
  onStatus?: (status: RunStatus) => void;
  onOutput?: (stream: "stdout" | "stderr", data: string) => void;
  /** Graded runs, as each test finishes. */
  onTest?: (outcome: TestOutcome) => void;
}

const RECONNECT_ATTEMPTS = 3;

/**
 * Starts an interactive run and follows it. Aborting `signal` closes the stream for good, and the
 * runner then stops the program within a few seconds.
 */
export async function runCode(
  request: RunRequest,
  handlers: RunHandlers & { onStart: (runId: string) => void },
  signal: AbortSignal,
): Promise<RunResult> {
  const { runId } = await apiFetch<{ runId: string }>("/lab/runs", {
    method: "POST",
    body: JSON.stringify(request),
  });
  handlers.onStart(runId);
  return followRun(runId, handlers, signal);
}

/**
 * Follows a run's events until it finishes: output as the program prints it, a graded run's tests
 * as they pass or fail. A dropped stream reconnects and resumes from the last event seen.
 */
export async function followRun(
  runId: string,
  handlers: RunHandlers,
  signal: AbortSignal,
): Promise<RunResult> {
  handlers.onStatus?.("queued");
  let lastSeq = 0;
  for (let attempt = 0; ; attempt++) {
    try {
      const result = await followEvents(runId, lastSeq, signal, (event) => {
        lastSeq = event.seq;
        if (event.type === "status") handlers.onStatus?.(event.status);
        else if (event.type === "output") handlers.onOutput?.(event.stream, event.data);
        else if (event.type === "test") handlers.onTest?.(event.outcome);
      });
      if (result) return result;
    } catch (err) {
      if (signal.aborted || err instanceof ApiError || attempt >= RECONNECT_ATTEMPTS) throw err;
    }
    if (attempt >= RECONNECT_ATTEMPTS) throw new Error("Lost connection to the code runner");
    await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)));
  }
}

// EventSource can't send an Authorization header, so the stream is read with fetch.
async function followEvents(
  runId: string,
  after: number,
  signal: AbortSignal,
  onEvent: (event: RunEvent) => void,
): Promise<RunResult | null> {
  const res = await apiRequest(`/lab/runs/${runId}/events?after=${after}`, { signal });
  const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";

  for (;;) {
    const { value, done } = await reader.read();
    if (done) return null;
    buffer += value;

    let boundary: number;
    while ((boundary = buffer.indexOf("\n\n")) !== -1) {
      const message = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 2);
      const data = message
        .split("\n")
        .filter((line) => line.startsWith("data: "))
        .map((line) => line.slice(6))
        .join("\n");
      if (!data) continue;

      const event = JSON.parse(data) as RunEvent;
      if (event.type === "finished") {
        void reader.cancel();
        return event.result;
      }
      onEvent(event);
    }
  }
}

/** A typed line, or `{ eof: true }` to close the program's input (Ctrl+D). */
export function sendStdin(runId: string, input: { data: string } | { eof: true }) {
  return apiFetch<void>(`/lab/runs/${runId}/stdin`, {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function stopRun(runId: string) {
  return apiFetch<void>(`/lab/runs/${runId}/stop`, { method: "POST" });
}
