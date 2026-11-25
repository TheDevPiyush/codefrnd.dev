import {
  activityHistoryStart,
  addDays,
  type ActivityOverview,
  type RunResult,
  type StreakSummary,
} from "@codefrnd/shared";
import type { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../lib/prisma";

/** A run counts as practice when the code actually ran, even if it failed to compile or crashed. */
export function countsTowardStreak(result: RunResult) {
  return result.outcome !== "error" && result.usage !== null;
}

/** The calendar date (YYYY-MM-DD) of `date` in `timeZone`. */
export function localDay(date: Date, timeZone: string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone }).format(date);
}

const dayToDate = (day: string) => new Date(`${day}T00:00:00Z`);
const dateToDay = (date: Date) => date.toISOString().slice(0, 10);

const FIRST_COMPLETION_COLUMNS = { puzzle: "puzzles", drill: "drills", lesson: "lessons" } as const;

/** The first time a learner solves a puzzle or a drill, or completes a lesson, with its points. */
export async function recordFirstCompletion(
  db: Prisma.TransactionClient,
  userId: string,
  timeZone: string,
  kind: keyof typeof FIRST_COMPLETION_COLUMNS,
  at: Date,
  points: number,
) {
  const day = dayToDate(localDay(at, timeZone));
  const column = FIRST_COMPLETION_COLUMNS[kind];
  await db.activityDay.upsert({
    where: { userId_day: { userId, day } },
    create: { userId, day, [column]: 1, points },
    update: { [column]: { increment: 1 }, points: { increment: points } },
  });
}

export async function recordRun(
  db: Prisma.TransactionClient,
  userId: string,
  timeZone: string,
  finishedAt: Date,
) {
  const day = dayToDate(localDay(finishedAt, timeZone));
  await db.activityDay.upsert({
    where: { userId_day: { userId, day } },
    create: { userId, day, runs: 1 },
    update: { runs: { increment: 1 } },
  });
}

export async function getActivity(userId: string, timeZone: string): Promise<ActivityOverview> {
  const rows = await prisma.activityDay.findMany({
    where: { userId },
    select: { day: true, runs: true, puzzles: true, drills: true, lessons: true },
    orderBy: { day: "asc" },
  });
  const today = localDay(new Date(), timeZone);
  const since = activityHistoryStart(today);
  const days = rows.map((row) => ({
    day: dateToDay(row.day),
    counts: { labRun: row.runs, puzzle: row.puzzles, drill: row.drills, lesson: row.lessons },
  }));

  return {
    streak: streakOf(
      days.map((d) => d.day),
      today,
    ),
    days: days.filter((d) => d.day >= since),
  };
}

/** `days` ascending. */
function streakOf(days: string[], today: string): StreakSummary {
  let longestStreak = 0;
  let length = 0;
  let previous: string | null = null;
  for (const day of days) {
    length = previous && addDays(previous, 1) === day ? length + 1 : 1;
    longestStreak = Math.max(longestStreak, length);
    previous = day;
  }

  const active = new Set(days);
  const activeToday = active.has(today);
  let currentStreak = 0;
  // Until today has a run, the streak still stands on yesterday.
  let day = activeToday ? today : addDays(today, -1);
  while (active.has(day)) {
    currentStreak += 1;
    day = addDays(day, -1);
  }

  return { currentStreak, longestStreak, activeToday, today };
}
