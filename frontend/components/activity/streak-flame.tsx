import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/** Lit: practised today. At risk: the streak is alive but today is still open. Out: no streak. */
export type FlameState = "lit" | "at-risk" | "out";

/** A one-shot effect; a new `id` replays it. */
export interface FlameEffect {
  kind: "spark" | "puff";
  id: number;
}

const OUTER =
  "M50 2C56 22 74 34 82 54C90 74 88 100 74 116C66 125 58 128 50 128C42 128 32 125 25 117C12 102 10 80 18 62C22 53 28 47 31 38C35 46 37 54 42 58C42 40 44 20 50 2Z";
const INNER =
  "M52 38C57 54 70 64 72 84C74 104 64 122 50 122C37 122 27 111 28 95C29 83 36 76 39 66C42 73 44 78 47 80C46 66 47 52 52 38Z";
const CORE =
  "M50 72C55 84 63 92 63 103C63 114 57 120 50 120C43 120 37 114 37 104C37 95 44 88 50 72Z";

const SPARK_ANGLES = [-110, -70, -45, -25, -8, 8, 25, 45, 70, 110];
const SMOKE_DRIFTS = ["-1.25rem", "0rem", "1.25rem"];

export function StreakFlame({
  state,
  effect,
  className,
}: {
  state: FlameState;
  effect: FlameEffect | null;
  className?: string;
}) {
  const burning = state !== "out";
  const layer = "origin-bottom [transform-box:fill-box]";

  return (
    <div className={cn("relative", className)}>
      <div
        aria-hidden
        className={cn(
          "absolute inset-x-[15%] top-1/3 bottom-0 rounded-full bg-flame-outer blur-3xl transition-opacity duration-1000",
          state === "lit" && "opacity-35 motion-safe:animate-pulse-soft",
          state === "at-risk" && "opacity-15",
          state === "out" && "opacity-0",
        )}
      />
      <svg
        key={effect?.id}
        viewBox="0 0 100 130"
        aria-hidden
        className={cn(
          "relative size-full transition-[filter,opacity] duration-700",
          state === "at-risk" && "opacity-80 saturate-60",
          state === "out" && "opacity-40 grayscale dark:opacity-60",
          effect?.kind === "spark" && "motion-safe:animate-flame-ignite",
          effect?.kind === "puff" && "motion-safe:animate-flame-puff",
        )}
      >
        <path
          d={OUTER}
          className={cn(layer, "fill-flame-outer", burning && "motion-safe:animate-flicker")}
        />
        <path
          d={INNER}
          className={cn(
            layer,
            "fill-flame-inner",
            burning && "[animation-delay:-0.4s] motion-safe:animate-flicker-fast",
          )}
        />
        <path
          d={CORE}
          className={cn(
            layer,
            "fill-flame-core",
            burning && "[animation-delay:-0.9s] motion-safe:animate-flicker",
          )}
        />
      </svg>
      {effect && <Burst key={effect.id} kind={effect.kind} />}
    </div>
  );
}

function Burst({ kind }: { kind: FlameEffect["kind"] }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {SPARK_ANGLES.map((angle, i) => (
        <span
          key={angle}
          className={cn(
            "absolute top-[45%] left-1/2 size-1.5 rounded-full opacity-0 motion-safe:animate-spark",
            kind === "spark" ? "bg-flame-core" : "bg-muted-foreground",
          )}
          style={{ "--angle": `${angle}deg`, animationDelay: `${(i % 3) * 60}ms` } as CSSProperties}
        />
      ))}
      {kind === "puff" &&
        SMOKE_DRIFTS.map((drift, i) => (
          <span
            key={drift}
            className="absolute top-1/3 left-1/2 size-12 rounded-full bg-muted-foreground/30 opacity-0 blur-md motion-safe:animate-smoke"
            style={{ "--drift": drift, animationDelay: `${150 + i * 120}ms` } as CSSProperties}
          />
        ))}
    </div>
  );
}
