"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * A counter whose digits roll like an odometer when `value` changes: up as it grows, down as it
 * shrinks. A leading digit that is no longer needed rolls to 0 and folds away.
 */
export function RollingNumber({ value, className }: { value: number; className?: string }) {
  const text = String(value);
  const [columns, setColumns] = useState(text.length);
  if (text.length > columns) setColumns(text.length);
  const padded = text.padStart(columns, "0");

  return (
    <span className={cn("inline-flex tabular-nums", className)}>
      <span className="sr-only">{value}</span>
      <span aria-hidden className="inline-flex h-[1.15em] overflow-hidden leading-[1.15em]">
        {[...padded].map((digit, i) => (
          <span
            // Keyed from the right, so the ones digit stays the same element as the number grows.
            key={padded.length - i}
            className={cn(
              "transition-[width] duration-500 motion-reduce:transition-none",
              i < padded.length - text.length ? "w-0" : "w-[1ch]",
            )}
          >
            <span
              className="flex flex-col transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none"
              style={{ transform: `translateY(-${Number(digit) * 10}%)` }}
            >
              {DIGITS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}
