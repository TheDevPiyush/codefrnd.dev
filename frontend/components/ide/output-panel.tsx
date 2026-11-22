"use client";

import type { RunResult } from "@codefrnd/shared";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export type RunStatus =
  | { state: "idle" }
  | { state: "queued" | "running" }
  | { state: "finished"; result: RunResult }
  | { state: "failed"; message: string };

const OUTCOME: Record<RunResult["outcome"], { label: string; className: string }> = {
  ok: { label: "Finished", className: "bg-success/15 text-success" },
  compile_error: { label: "Compile error", className: "bg-destructive/15 text-destructive" },
  runtime_error: { label: "Runtime error", className: "bg-destructive/15 text-destructive" },
  timeout: { label: "Time limit exceeded", className: "bg-warning/15 text-warning" },
  memory_limit: { label: "Memory limit exceeded", className: "bg-warning/15 text-warning" },
  output_limit: { label: "Too much output", className: "bg-warning/15 text-warning" },
  error: { label: "Couldn't run", className: "bg-destructive/15 text-destructive" },
};

export function OutputPanel({
  status,
  stdin,
  onStdinChange,
}: {
  status: RunStatus;
  stdin: string;
  onStdinChange: (value: string) => void;
}) {
  return (
    <Tabs defaultValue="output" className="flex h-full flex-col gap-0">
      <div className="flex items-center justify-between gap-3 border-b px-3 py-1.5">
        <TabsList>
          <TabsTrigger value="output">Output</TabsTrigger>
          <TabsTrigger value="input">Input{stdin ? " •" : ""}</TabsTrigger>
        </TabsList>
        <StatusBadge status={status} />
      </div>

      <TabsContent
        value="output"
        className="min-h-0 flex-1 overflow-auto p-4 font-mono text-[13px]"
      >
        <Output status={status} />
      </TabsContent>
      <TabsContent value="input" className="min-h-0 flex-1 p-3">
        <Textarea
          value={stdin}
          onChange={(e) => onStdinChange(e.target.value)}
          placeholder="Text your program reads from standard input (input(), Scanner, cin…)"
          className="h-full resize-none font-mono text-[13px]"
          spellCheck={false}
        />
      </TabsContent>
    </Tabs>
  );
}

function StatusBadge({ status }: { status: RunStatus }) {
  if (status.state === "queued" || status.state === "running") {
    return (
      <span className="flex items-center gap-2 text-xs text-muted-foreground">
        <Spinner />
        {status.state === "queued" ? "Waiting for a runner…" : "Running…"}
      </span>
    );
  }
  if (status.state !== "finished") return null;
  const { result } = status;
  const outcome = OUTCOME[result.outcome];
  const exitCode = result.run?.exitCode;
  return (
    <span className="flex items-center gap-2 text-xs text-muted-foreground">
      {exitCode != null && result.outcome === "runtime_error" && <span>exit {exitCode}</span>}
      {result.usage ? (
        <>
          <span>{result.usage.wallMs} ms</span>
          <span>{(result.usage.memoryBytes / 1_000_000).toFixed(1)} MB</span>
        </>
      ) : (
        result.durationMs > 0 && <span>{result.durationMs} ms</span>
      )}
      <Badge className={cn("border-transparent", outcome.className)}>{outcome.label}</Badge>
    </span>
  );
}

function Output({ status }: { status: RunStatus }) {
  if (status.state === "idle") {
    return (
      <p className="font-sans text-sm text-muted-foreground">
        Press <span className="font-medium text-foreground">Run</span> or{" "}
        <kbd className="rounded border px-1.5 py-0.5 font-mono text-xs">Ctrl/⌘ + Enter</kbd> to run
        your code.
      </p>
    );
  }
  if (status.state === "failed") return <p className="text-destructive">{status.message}</p>;
  if (status.state !== "finished") return null;

  const { compile, run, message, outcome, limits } = status.result;
  const compileFailed = outcome === "compile_error";
  const stdout = run?.stdout ?? "";
  const stderr = run?.stderr ?? "";

  return (
    <div className="space-y-3 break-words whitespace-pre-wrap">
      {message && <p className="font-sans text-destructive">{message}</p>}
      {compileFailed && compile && (
        <pre className="text-destructive">
          {compile.stderr || compile.stdout || "Compilation failed"}
        </pre>
      )}
      {stdout && <pre>{stdout}</pre>}
      {stderr && <pre className="text-destructive">{stderr}</pre>}
      {outcome === "timeout" && (
        <p className="font-sans text-warning">
          Your program ran longer than{" "}
          {limits ? `${limits.runTimeoutMs / 1000} seconds` : "allowed"} and was stopped. Check for
          infinite loops or input it is waiting for.
        </p>
      )}
      {outcome === "memory_limit" && (
        <p className="font-sans text-warning">
          Your program used more than {limits ? `${limits.memoryMb} MB` : "the allowed"} of memory
          and was stopped. Look for lists or strings that keep growing.
        </p>
      )}
      {outcome === "output_limit" && (
        <p className="font-sans text-warning">
          Your program printed more output than we can show and was stopped. Check for a print
          inside a loop that never ends.
        </p>
      )}
      {outcome === "ok" && !stdout && !stderr && (
        <p className="font-sans text-muted-foreground">Program finished with no output.</p>
      )}
    </div>
  );
}
