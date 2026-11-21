import type { RunEvent, RunRequest, RunResult } from "@codefrnd/shared";
import { apiFetch, apiRequest } from "@/lib/api";

/** Starts a run and follows its server-sent events until the result arrives. */
export async function runCode(
  request: RunRequest,
  onStatus: (status: "queued" | "running") => void,
  signal?: AbortSignal,
): Promise<RunResult> {
  const { runId } = await apiFetch<{ runId: string }>("/lab/runs", {
    method: "POST",
    body: JSON.stringify(request),
    signal,
  });
  onStatus("queued");

  // EventSource can't send an Authorization header, so the stream is read with fetch.
  const res = await apiRequest(`/lab/runs/${runId}/events`, { signal });
  const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";

  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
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
      if (event.status === "finished") {
        void reader.cancel();
        return event.result;
      }
      onStatus(event.status);
    }
  }
  throw new Error("Lost connection to the code runner");
}
