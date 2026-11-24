"use client";

import { CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const lines = (text: string) => text.replace(/\n+$/, "").split("\n");

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="ghost"
      size="icon-xs"
      aria-label={`Copy ${label}`}
      onClick={() => {
        void navigator.clipboard.writeText(text).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        });
      }}
    >
      {copied ? <CheckIcon className="text-success" /> : <CopyIcon />}
    </Button>
  );
}

/**
 * A labelled block of program text. With `compareTo`, lines that differ from it are marked, so a
 * wrong answer shows exactly where the output went off.
 */
export function OutputBlock({
  label,
  text,
  compareTo,
  tone,
  className,
}: {
  label: string;
  text: string;
  compareTo?: string;
  tone?: "expected" | "actual";
  className?: string;
}) {
  const other = compareTo === undefined ? null : lines(compareTo);
  const own = lines(text);
  const differs = (i: number) =>
    other !== null && (own[i] ?? "").trimEnd() !== (other[i] ?? "").trimEnd();

  return (
    <div className={cn("min-w-0 space-y-1.5", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {label}
        </span>
        <CopyButton text={text} label={label.toLowerCase()} />
      </div>
      <pre className="overflow-x-auto rounded-xl bg-muted/70 py-2.5 font-mono text-sm leading-relaxed">
        {text === "" ? (
          <span className="px-3 text-muted-foreground italic">(no output)</span>
        ) : (
          own.map((line, i) => (
            <div
              key={i}
              className={cn(
                "min-h-[1lh] px-3 whitespace-pre",
                differs(i) && (tone === "expected" ? "bg-success/10" : "bg-destructive/10"),
              )}
            >
              {line}
            </div>
          ))
        )}
      </pre>
    </div>
  );
}
