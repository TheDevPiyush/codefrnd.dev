"use client";

import {
  ACTIVITY_HISTORY_WEEKS,
  ACTIVITY_KINDS,
  activityHistoryStart,
  addDays,
  type ActivityDaySummary,
  type ActivityKind,
} from "@codefrnd/shared";
import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Counts = ActivityDaySummary["counts"];

const KINDS: Record<ActivityKind, { legend: string; one: string; many: string }> = {
  labRun: { legend: "Lab run", one: "lab run", many: "lab runs" },
  puzzle: { legend: "Puzzle", one: "puzzle solved", many: "puzzles solved" },
  drill: { legend: "Drill", one: "drill solved", many: "drills solved" },
  lesson: { legend: "Lesson", one: "lesson learned", many: "lessons learned" },
};

// Index is the level: no practice, then one shade per kind in ACTIVITY_KINDS order.
const LEVEL_CLASSES = [
  "bg-muted",
  "bg-highlight/30",
  "bg-highlight/55",
  "bg-highlight/80",
  "bg-highlight",
];

/** A day's level is the strongest kind of practice done that day. */
const levelOf = (counts: Counts | undefined) =>
  ACTIVITY_KINDS.reduce((level, kind, i) => ((counts?.[kind] ?? 0) > 0 ? i + 1 : level), 0);

function describe(counts: Counts | undefined) {
  const parts = ACTIVITY_KINDS.flatMap((kind) => {
    const n = counts?.[kind] ?? 0;
    return n > 0 ? [`${n} ${n === 1 ? KINDS[kind].one : KINDS[kind].many}`] : [];
  });
  return parts.length > 0 ? parts.join(", ") : "No practice";
}

// Days are calendar dates, so format them as UTC to keep the viewer's offset out of it.
const asDate = (day: string) => new Date(`${day}T00:00:00Z`);
const dayFormat = new Intl.DateTimeFormat(undefined, {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});
const monthFormat = new Intl.DateTimeFormat(undefined, { month: "short", timeZone: "UTC" });
const WEEKDAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

export function ActivityHeatmap({
  days,
  today,
  className,
}: {
  days: ActivityDaySummary[];
  today: string;
  className?: string;
}) {
  const counts = useMemo(() => new Map(days.map((d) => [d.day, d.counts])), [days]);
  const { calendar, months } = useMemo(() => {
    const calendar: string[] = [];
    for (let day = activityHistoryStart(today); day <= today; day = addDays(day, 1)) {
      calendar.push(day);
    }
    // A month's label sits over the first week that starts in it.
    const months = calendar.flatMap((day, i) =>
      i % 7 === 0 && day.slice(0, 7) !== calendar[i - 7]?.slice(0, 7)
        ? [{ week: i / 7, label: monthFormat.format(asDate(day)) }]
        : [],
    );
    // The first column's month is usually a sliver; drop its label if it would collide.
    if ((months[1]?.week ?? Infinity) < 3) months.shift();
    return { calendar, months };
  }, [today]);

  const [selected, setSelected] = useState<string | null>(null);

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Activity</CardTitle>
        <CardDescription>
          {days.length} active {days.length === 1 ? "day" : "days"} in the past year
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-center gap-6">
        {/* On narrow screens the grid scrolls; rtl makes it open at the recent end. */}
        <div className="overflow-x-auto pb-1 [direction:rtl]">
          <div
            className="grid min-w-[40rem] gap-[3px] text-xs text-muted-foreground [direction:ltr]"
            style={{
              gridTemplateColumns: `auto repeat(${ACTIVITY_HISTORY_WEEKS}, minmax(0.5rem, 1fr))`,
            }}
            onPointerLeave={() => setSelected(null)}
          >
            {months.map(({ week, label }) => (
              <span key={week} className="row-start-1 pb-1" style={{ gridColumnStart: week + 2 }}>
                {label}
              </span>
            ))}
            {/* Every row gets a label cell, so the sticky column covers the cells scrolling under it. */}
            {WEEKDAY_LABELS.map((label, weekday) => (
              <span
                key={weekday}
                className="sticky left-0 z-10 col-start-1 flex items-center bg-card pr-2 leading-none"
                style={{ gridRowStart: weekday + 2 }}
              >
                {label}
              </span>
            ))}
            {calendar.map((day, i) => {
              const week = Math.floor(i / 7);
              return (
                <div
                  key={day}
                  aria-hidden
                  className={cn(
                    "aspect-square rounded-[3px] transition-transform duration-150 hover:scale-125 motion-safe:animate-in motion-safe:duration-500 motion-safe:fill-mode-backwards motion-safe:zoom-in-50 motion-safe:fade-in",
                    LEVEL_CLASSES[levelOf(counts.get(day))],
                    day === today && "ring-1 ring-foreground/40",
                    day === selected && "scale-125",
                  )}
                  style={{
                    gridColumnStart: week + 2,
                    gridRowStart: (i % 7) + 2,
                    animationDelay: `${week * 12}ms`,
                  }}
                  onPointerEnter={() => setSelected(day)}
                  onClick={() => setSelected(day)}
                />
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm">
          <p aria-live="polite" className="text-muted-foreground">
            {selected ? (
              <>
                <span className="font-medium text-foreground">
                  {dayFormat.format(asDate(selected))}
                </span>
                {" · "}
                {describe(counts.get(selected))}
              </>
            ) : (
              "Brighter days mean deeper practice."
            )}
          </p>
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
            {ACTIVITY_KINDS.map((kind, i) => (
              <li key={kind} className="flex items-center gap-1.5">
                <span className={cn("size-3 rounded-[3px]", LEVEL_CLASSES[i + 1])} />
                {KINDS[kind].legend}
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
