"use client";

import "@xterm/xterm/css/xterm.css";
import type { RunResult, RunStatus } from "@codefrnd/shared";
import { BroomIcon } from "@phosphor-icons/react";
import type { FitAddon } from "@xterm/addon-fit";
import type { ITheme, Terminal as XTerm } from "@xterm/xterm";
import { useEffect, useImperativeHandle, useRef, type ReactNode, type Ref } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { tokenToHex } from "@/lib/theme-color";
import { cn } from "@/lib/utils";

export type TerminalStatus =
  | { state: "idle" }
  | { state: RunStatus }
  | { state: "finished"; result: RunResult }
  | { state: "failed"; message: string };

export type NoticeTone = "muted" | "success" | "warning" | "error";

export interface TerminalHandle {
  reset(): void;
  write(data: string, stream?: "stdout" | "stderr"): void;
  notice(text: string, tone: NoticeTone): void;
}

const TONE_ANSI: Record<NoticeTone, string> = {
  muted: "\x1b[90m",
  success: "\x1b[32m",
  warning: "\x1b[33m",
  error: "\x1b[31m",
};
const ANSI_RESET = "\x1b[0m";
const SHOW_CURSOR = "\x1b[?25h";
const HIDE_CURSOR = "\x1b[?25l";

const OUTCOME: Record<RunResult["outcome"], { label: string; className: string }> = {
  ok: { label: "Finished", className: "bg-success/15 text-success" },
  compile_error: { label: "Compile error", className: "bg-destructive/15 text-destructive" },
  runtime_error: { label: "Runtime error", className: "bg-destructive/15 text-destructive" },
  timeout: { label: "CPU limit", className: "bg-warning/15 text-warning" },
  session_timeout: { label: "Time limit", className: "bg-warning/15 text-warning" },
  memory_limit: { label: "Memory limit", className: "bg-warning/15 text-warning" },
  output_limit: { label: "Too much output", className: "bg-warning/15 text-warning" },
  stopped: { label: "Stopped", className: "bg-muted text-muted-foreground" },
  error: { label: "Couldn't run", className: "bg-destructive/15 text-destructive" },
};

const seconds = (ms: number) => `${ms / 1000}s`;

/** The line printed under the program's output once it ends. */
export function outcomeNotice(result: RunResult): { text: string; tone: NoticeTone } {
  const { limits } = result;
  switch (result.outcome) {
    case "ok":
      return { text: "Process exited with code 0", tone: "muted" };
    case "runtime_error":
      return { text: `Process exited with code ${result.exitCode ?? "?"}`, tone: "error" };
    case "compile_error":
      return { text: result.message ?? "Compilation failed", tone: "error" };
    case "timeout":
      return {
        text: `Stopped: used more than ${limits ? seconds(limits.runTimeoutMs) : "the allowed"} of CPU time. Check for infinite loops.`,
        tone: "warning",
      };
    case "session_timeout":
      return {
        text: `Stopped: ran for more than ${limits ? seconds(limits.sessionTimeoutMs) : "the allowed time"}, including time waiting for input.`,
        tone: "warning",
      };
    case "memory_limit":
      return {
        text: `Stopped: used more than ${limits ? `${limits.memoryMb} MB` : "the allowed"} of memory. Look for lists or strings that keep growing.`,
        tone: "warning",
      };
    case "output_limit":
      return {
        text: "Stopped: printed more output than the terminal can hold. Check for a print inside an endless loop.",
        tone: "warning",
      };
    case "stopped":
      return { text: "Stopped", tone: "muted" };
    case "error":
      return {
        text: result.message ?? "Something went wrong while running your code.",
        tone: "error",
      };
  }
}

function terminalTheme(): ITheme {
  const background = tokenToHex("--background");
  return {
    background,
    foreground: tokenToHex("--foreground"),
    cursor: tokenToHex("--highlight"),
    cursorAccent: background,
    selectionBackground: tokenToHex("--muted"),
    red: tokenToHex("--destructive"),
    brightRed: tokenToHex("--destructive"),
    green: tokenToHex("--success"),
    brightGreen: tokenToHex("--success"),
    yellow: tokenToHex("--warning"),
    brightYellow: tokenToHex("--warning"),
    brightBlack: tokenToHex("--muted-foreground"),
  };
}

export function TerminalPanel({
  ref,
  status,
  onInput,
  onEndInput,
  onInterrupt,
  onRun,
  title,
}: {
  ref: Ref<TerminalHandle>;
  status: TerminalStatus;
  /** Replaces the "Terminal" label, e.g. with tabs when the panel shares space. */
  title?: ReactNode;
  /** A line the user typed, including its trailing newline. */
  onInput: (line: string) => void;
  /** Ctrl+D on an empty line: the program's input ends. */
  onEndInput: () => void;
  onInterrupt: () => void;
  onRun: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const termRef = useRef<XTerm | null>(null);
  // Writes that arrive before xterm has loaded are replayed once it has.
  const backlogRef = useRef("");
  const atLineStartRef = useRef(true);
  const lineRef = useRef("");
  const acceptingInput = status.state === "running";
  const handlersRef = useRef({ onInput, onEndInput, onInterrupt, onRun, acceptingInput });
  useEffect(() => {
    handlersRef.current = { onInput, onEndInput, onInterrupt, onRun, acceptingInput };
  });

  function output(data: string) {
    if (!data) return;
    atLineStartRef.current = data.endsWith("\n");
    if (termRef.current) termRef.current.write(data);
    else backlogRef.current += data;
  }

  useImperativeHandle(ref, () => ({
    reset() {
      backlogRef.current = "";
      lineRef.current = "";
      atLineStartRef.current = true;
      termRef.current?.reset();
    },
    write(data, stream = "stdout") {
      output(stream === "stderr" ? `${TONE_ANSI.error}${data}${ANSI_RESET}` : data);
    },
    notice(text, tone) {
      output(`${atLineStartRef.current ? "" : "\n"}${TONE_ANSI[tone]}${text}${ANSI_RESET}\n`);
    },
  }));

  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};

    void (async () => {
      const [{ Terminal }, { FitAddon }] = await Promise.all([
        import("@xterm/xterm"),
        import("@xterm/addon-fit"),
      ]);
      const container = containerRef.current;
      if (disposed || !container) return;

      const term = new Terminal({
        convertEol: true,
        cursorBlink: true,
        cursorStyle: "bar",
        cursorInactiveStyle: "none",
        fontFamily: "var(--font-geist-mono), ui-monospace, monospace",
        fontSize: 14,
        lineHeight: 1.3,
        scrollback: 5000,
        theme: terminalTheme(),
      });
      const fit: FitAddon = new FitAddon();
      term.loadAddon(fit);
      term.open(container);
      term.write(HIDE_CURSOR + backlogRef.current);
      backlogRef.current = "";
      termRef.current = term;

      term.attachCustomKeyEventHandler((event) => {
        if (event.type !== "keydown") return true;
        if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
          handlersRef.current.onRun();
          return false;
        }
        // Ctrl+C copies a selection, like most terminals; without one it interrupts the program.
        if (event.ctrlKey && event.key === "c" && term.hasSelection()) {
          void navigator.clipboard.writeText(term.getSelection());
          return false;
        }
        return true;
      });

      // There is no TTY behind the program, so the terminal does line editing itself, like a
      // shell in "cooked" mode: echo what is typed, send the whole line on Enter.
      term.onData((data) => {
        const { acceptingInput, onInput, onEndInput, onInterrupt } = handlersRef.current;
        if (data === "\x03") {
          if (acceptingInput) {
            term.write("^C");
            atLineStartRef.current = false;
            lineRef.current = "";
            onInterrupt();
          }
          return;
        }
        if (!acceptingInput || data.startsWith("\x1b")) return;
        // Ctrl+D, like a real terminal: sends a partly typed line as is, or ends input on an empty one.
        if (data === "\x04") {
          if (lineRef.current) onInput(lineRef.current);
          else onEndInput();
          lineRef.current = "";
          return;
        }

        for (const char of data.replace(/\r\n?/g, "\r")) {
          if (char === "\r") {
            term.write("\r\n");
            atLineStartRef.current = true;
            onInput(`${lineRef.current}\n`);
            lineRef.current = "";
          } else if (char === "\x7f" || char === "\b") {
            const chars = Array.from(lineRef.current);
            if (chars.pop() !== undefined) {
              lineRef.current = chars.join("");
              term.write("\b \b");
            }
          } else if (char >= " ") {
            lineRef.current += char;
            term.write(char);
            atLineStartRef.current = false;
          }
        }
      });

      const resize = new ResizeObserver(() => fit.fit());
      resize.observe(container);
      void document.fonts.ready.then(() => !disposed && fit.fit());
      const themeObserver = new MutationObserver(() => {
        term.options.theme = terminalTheme();
      });
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class"],
      });

      cleanup = () => {
        resize.disconnect();
        themeObserver.disconnect();
        term.dispose();
        termRef.current = null;
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  useEffect(() => {
    const term = termRef.current;
    if (!term) return;
    term.write(acceptingInput ? SHOW_CURSOR : HIDE_CURSOR);
    if (acceptingInput) term.focus();
  }, [acceptingInput]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-10 shrink-0 items-center justify-between gap-3 border-b px-3">
        {title ?? <span className="text-sm font-medium">Terminal</span>}
        <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
          <StatusLine status={status} />
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Clear terminal"
            onClick={() => {
              lineRef.current = "";
              atLineStartRef.current = true;
              termRef.current?.clear();
            }}
          >
            <BroomIcon />
          </Button>
        </div>
      </div>
      <div className="relative min-h-0 flex-1 py-2 pl-3" onClick={() => termRef.current?.focus()}>
        <div ref={containerRef} className="h-full" />
        {status.state === "idle" && (
          <p className="pointer-events-none absolute inset-x-3 top-2 text-sm text-muted-foreground">
            Press <span className="font-medium text-foreground">Run</span> or{" "}
            <kbd className="rounded border px-1.5 py-0.5 font-mono text-xs">Ctrl/⌘ + Enter</kbd>.
            Output appears here as your program prints it, and you can type input when it asks (
            <kbd className="rounded border px-1.5 py-0.5 font-mono text-xs">Ctrl + D</kbd> ends
            input).
          </p>
        )}
      </div>
    </div>
  );
}

function StatusLine({ status }: { status: TerminalStatus }) {
  switch (status.state) {
    case "idle":
    case "failed":
      return null;
    case "queued":
    case "compiling":
      return (
        <span className="flex items-center gap-2">
          <Spinner />
          {status.state === "queued" ? "Waiting for a runner…" : "Compiling…"}
        </span>
      );
    case "running":
      return (
        <span className="flex items-center gap-2">
          <Spinner />
          <span className="hidden sm:inline">Running · type input and press Enter</span>
          <span className="sm:hidden">Running</span>
        </span>
      );
    case "finished": {
      const { result } = status;
      const outcome = OUTCOME[result.outcome];
      return (
        <span className="flex items-center gap-2">
          {result.usage && (
            <span className="hidden sm:inline">
              {result.usage.cpuMs} ms CPU · {(result.usage.memoryBytes / 1_000_000).toFixed(1)} MB
            </span>
          )}
          <Badge className={cn("border-transparent", outcome.className)}>{outcome.label}</Badge>
        </span>
      );
    }
  }
}
