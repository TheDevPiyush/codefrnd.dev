"use client";

import { FireIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { activityQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

const days = (n: number) => `${n}-day`;

export function StreakChip({ className }: { className?: string }) {
  const activity = useQuery(activityQuery);
  if (!activity.data) return null;

  const { currentStreak, longestStreak, activeToday } = activity.data.streak;
  const hint = activeToday
    ? `${days(currentStreak)} streak · longest ${longestStreak}`
    : currentStreak > 0
      ? `Run some code today to keep your ${days(currentStreak)} streak`
      : "Run code to start a streak";

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span
            tabIndex={0}
            aria-label={hint}
            className={cn(
              "flex h-8 shrink-0 items-center gap-1 rounded-full px-2.5 text-sm font-semibold tabular-nums",
              activeToday ? "bg-highlight/10 text-highlight" : "bg-muted text-muted-foreground",
              className,
            )}
          />
        }
      >
        <FireIcon weight={activeToday ? "fill" : "bold"} className="size-4" />
        {currentStreak}
      </TooltipTrigger>
      <TooltipContent>{hint}</TooltipContent>
    </Tooltip>
  );
}
