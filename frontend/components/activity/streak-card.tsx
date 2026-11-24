"use client";

import type { StreakSummary } from "@codefrnd/shared";
import { useEffect, useState } from "react";
import { StreakFlame, type FlameEffect, type FlameState } from "@/components/activity/streak-flame";
import { RollingNumber } from "@/components/rolling-number";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

type Shown = Pick<StreakSummary, "currentStreak" | "longestStreak" | "activeToday">;

// The card first shows the streak as the user last saw it on this browser, then after a beat plays
// what changed since: a spark and a count up when it grew, a puff and a roll down when it broke.
const REVEAL_DELAY_MS = 1500;
const seenKey = (userId: string) => `codefrnd:streak-seen:${userId}`;

function readSeen(userId: string): Shown | null {
  try {
    const saved = localStorage.getItem(seenKey(userId));
    return saved ? (JSON.parse(saved) as Shown) : null;
  } catch {
    return null;
  }
}

function writeSeen(userId: string, { currentStreak, longestStreak, activeToday }: Shown) {
  try {
    localStorage.setItem(
      seenKey(userId),
      JSON.stringify({ currentStreak, longestStreak, activeToday }),
    );
  } catch {
    // Storage blocked: the card still works, it just can't animate the next visit.
  }
}

const sameStreak = (a: Shown, b: Shown) =>
  a.currentStreak === b.currentStreak &&
  a.longestStreak === b.longestStreak &&
  a.activeToday === b.activeToday;

export function StreakCard({
  userId,
  streak,
  className,
}: {
  userId: string;
  streak: StreakSummary;
  className?: string;
}) {
  const [shown, setShown] = useState<Shown>(() => readSeen(userId) ?? streak);
  const [effect, setEffect] = useState<FlameEffect | null>(null);

  useEffect(() => {
    if (sameStreak(shown, streak)) {
      writeSeen(userId, streak);
      return;
    }
    const timer = setTimeout(() => {
      if (streak.currentStreak > shown.currentStreak) {
        setEffect({ kind: "spark", id: Date.now() });
      } else if (streak.currentStreak === 0 && shown.currentStreak > 0) {
        setEffect({ kind: "puff", id: Date.now() });
      }
      setShown(streak);
    }, REVEAL_DELAY_MS);
    return () => clearTimeout(timer);
  }, [shown, streak, userId]);

  const state: FlameState =
    shown.currentStreak === 0 ? "out" : shown.activeToday ? "lit" : "at-risk";
  const message = {
    lit: "You've coded today. Come back tomorrow to keep it burning.",
    "at-risk": "Run some code today to keep your streak alive.",
    out:
      shown.longestStreak > 0
        ? "Your streak went out. Run some code to light it again."
        : "Run code in any project to start your streak.",
  }[state];

  return (
    <Card className={cn("items-center justify-center gap-5 px-6 text-center", className)}>
      <StreakFlame state={state} effect={effect} className="h-36 w-28" />
      <div className="flex items-end gap-6">
        <div className="flex flex-col items-center gap-1">
          <RollingNumber
            value={shown.currentStreak}
            className={cn(
              "font-heading text-6xl font-bold transition-colors duration-700",
              state === "out" && "text-muted-foreground",
            )}
          />
          <span className="text-sm text-muted-foreground">day streak</span>
        </div>
        <Separator orientation="vertical" className="h-12 self-center" />
        <div className="flex flex-col items-center gap-1">
          <RollingNumber
            value={shown.longestStreak}
            className="font-heading text-3xl font-semibold text-muted-foreground"
          />
          <span className="text-sm text-muted-foreground">longest</span>
        </div>
      </div>
      <p className="max-w-64 text-sm text-muted-foreground">{message}</p>
    </Card>
  );
}
