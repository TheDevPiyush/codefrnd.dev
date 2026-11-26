import type { RunRequest, RunResult } from "@codefrnd/shared";
import type { RunHandlers } from "@/lib/lab";

export type RunLocation = "browser" | "server";

export interface RunnerHandlers extends RunHandlers {
  /** A line for the terminal that isn't program output: loading, fallback, failed input. */
  onNotice?: (text: string, tone: "muted" | "warning" | "error") => void;
}

/**
 * One interactive run, wherever it happens. Aborting the signal given to `start` means nobody is
 * watching any more (page left); `stop` is the user pressing Stop.
 */
export interface RunHandle {
  readonly location: RunLocation;
  result: Promise<RunResult>;
  /** A typed line, including its newline. */
  sendInput(line: string): void;
  /** Ctrl+D: the program's input ends. */
  endInput(): void;
  stop(): void;
}

export type StartRun = (
  request: RunRequest,
  handlers: RunnerHandlers,
  signal: AbortSignal,
) => RunHandle;
