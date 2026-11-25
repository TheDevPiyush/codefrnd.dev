"use client";

import { parseSqlRows, type OutputCompare } from "@codefrnd/shared";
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
 * wrong answer shows exactly where the output went off. SQL results compared as rows show as a
 * table, marking the rows that differ.
 */
export function OutputBlock({
  label,
  text,
  compareTo,
  compare = "exact",
  tone,
  className,
}: {
  label: string;
  text: string;
  compareTo?: string;
  compare?: OutputCompare;
  tone?: "expected" | "actual";
  className?: string;
}) {
  const other = compareTo === undefined ? null : lines(compareTo);
  const own = lines(text);
  const differs = (i: number) =>
    other !== null && (own[i] ?? "").trimEnd() !== (other[i] ?? "").trimEnd();
  const rows = compare === "exact" || compare === "tokens" ? null : parseSqlRows(text);
  const mark = tone === "expected" ? "bg-success/10" : "bg-destructive/10";

  return (
    <div className={cn("min-w-0 space-y-1.5", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {label}
        </span>
        <CopyButton text={text} label={label.toLowerCase()} />
      </div>
      {rows ? (
        <ResultRows
          rows={rows}
          compareTo={compareTo}
          ordered={compare === "rows_ordered"}
          mark={mark}
        />
      ) : (
        <pre
          data-slot="output"
          className="overflow-x-auto rounded-xl bg-muted/70 py-2.5 font-mono text-sm leading-relaxed"
        >
          {text === "" ? (
            <span className="px-3 text-muted-foreground italic">(no output)</span>
          ) : (
            own.map((line, i) => (
              <div key={i} className={cn("min-h-[1lh] px-3 whitespace-pre", differs(i) && mark)}>
                {line}
              </div>
            ))
          )}
        </pre>
      )}
    </div>
  );
}

const rowKey = (row: Record<string, unknown>) => JSON.stringify(Object.values(row));

function ResultRows({
  rows,
  compareTo,
  ordered,
  mark,
}: {
  rows: Record<string, unknown>[];
  compareTo?: string;
  ordered: boolean;
  mark: string;
}) {
  const other = compareTo === undefined ? null : (parseSqlRows(compareTo)?.map(rowKey) ?? null);
  const differs = (row: Record<string, unknown>, i: number) =>
    other !== null && (ordered ? other[i] !== rowKey(row) : !other.includes(rowKey(row)));
  const columns = [...new Set(rows.flatMap((row) => Object.keys(row)))];

  if (rows.length === 0) {
    return (
      <p
        data-slot="output"
        className="rounded-xl bg-muted/70 px-3 py-2.5 text-sm text-muted-foreground italic"
      >
        (no rows)
      </p>
    );
  }
  return (
    <div data-slot="output" className="overflow-x-auto rounded-xl bg-muted/70">
      <table className="w-full font-mono text-sm">
        <thead>
          <tr className="border-b border-foreground/10 text-left text-xs text-muted-foreground">
            {columns.map((column) => (
              <th key={column} className="px-3 py-2 font-medium">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className={cn(differs(row, i) && mark)}>
              {columns.map((column) => (
                <td key={column} className="px-3 py-1.5 whitespace-pre">
                  {row[column] === null ? (
                    <span className="text-muted-foreground">NULL</span>
                  ) : (
                    String(row[column] ?? "")
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
