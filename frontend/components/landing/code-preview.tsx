"use client";

import { LANGUAGE_LIST, type LanguageDef } from "@codefrnd/shared";
import { CheckCircleIcon, PlayIcon } from "@phosphor-icons/react";
import { Fragment, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

/** What each starter template prints. */
const OUTPUT = "Hello, world!";
const CYCLE_MS = 5000;
const RUN_DELAY_MS = 1400;
const RUN_DURATION_MS = 700;

type RunState = "idle" | "running" | "done";

/** Highlights string literals only: enough to read as code without a heavy highlighter. */
function highlight(code: string) {
  return code.split(/("(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)/g).map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className="text-success">
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

/**
 * Hero visual: a small editor that walks through the real starter templates from the language
 * registry and "runs" each one. Auto-advances until the visitor picks a language.
 */
export function CodePreview() {
  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const [run, setRun] = useState<RunState>("idle");
  const lang: LanguageDef | undefined = LANGUAGE_LIST[index];

  // Fake a run shortly after each language appears.
  useEffect(() => {
    const start = setTimeout(() => setRun("running"), RUN_DELAY_MS);
    const finish = setTimeout(() => setRun("done"), RUN_DELAY_MS + RUN_DURATION_MS);
    return () => {
      clearTimeout(start);
      clearTimeout(finish);
    };
  }, [index]);

  useEffect(() => {
    if (!autoplay) return;
    const timer = setTimeout(() => {
      setRun("idle");
      setIndex((i) => (i + 1) % LANGUAGE_LIST.length);
    }, CYCLE_MS);
    return () => clearTimeout(timer);
  }, [autoplay, index]);

  function select(next: number) {
    setRun("idle");
    setIndex(next);
  }

  function runNow() {
    setAutoplay(false);
    setRun("running");
    setTimeout(() => setRun("done"), RUN_DURATION_MS);
  }

  if (!lang) return null;

  return (
    <div className="overflow-hidden rounded-3xl border bg-card text-card-foreground shadow-sm">
      {/* Language tabs */}
      <div
        role="tablist"
        aria-label="Languages"
        className="flex [scrollbar-width:none] gap-1 overflow-x-auto border-b px-3 py-2"
      >
        {LANGUAGE_LIST.map((item, i) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={i === index}
            onClick={() => {
              setAutoplay(false);
              select(i);
            }}
            className={cn(
              "shrink-0 cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors",
              i === index
                ? "bg-secondary text-secondary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* File bar */}
      <div className="flex items-center justify-between gap-3 px-4 pt-3">
        <span className="font-mono text-xs text-muted-foreground">{lang.entryFile}</span>
        <Button size="xs" onClick={runNow} disabled={run === "running"}>
          {run === "running" ? <Spinner /> : <PlayIcon weight="fill" />}
          Run
        </Button>
      </div>

      {/* Code */}
      <pre
        key={lang.id}
        className="h-52 overflow-auto px-4 py-3 font-mono text-[13px] leading-relaxed motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in"
      >
        <code>{highlight(lang.template)}</code>
      </pre>

      {/* Output */}
      <div className="border-t bg-muted/50 px-4 py-3 font-mono text-[13px]">
        <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
          <span>Output</span>
          {run === "done" && (
            <span className="flex items-center gap-1 text-success motion-safe:animate-in motion-safe:fade-in">
              <CheckCircleIcon weight="fill" /> Finished
            </span>
          )}
        </div>
        <div className="h-5" aria-live="polite">
          {run === "running" && <span className="text-muted-foreground">Running…</span>}
          {run === "done" && (
            <span className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1">
              {OUTPUT}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
