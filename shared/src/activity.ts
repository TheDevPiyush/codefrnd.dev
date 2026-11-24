/**
 * Everything that counts as practice, weakest to strongest. Any of them keeps the streak alive;
 * a day's shade on the heatmap comes from the strongest kind done that day.
 */
export const ACTIVITY_KINDS = ["labRun", "puzzle", "drill", "lesson"] as const;
export type ActivityKind = (typeof ACTIVITY_KINDS)[number];

const DAY_MS = 24 * 3600 * 1000;

// Days are YYYY-MM-DD strings; doing the arithmetic at UTC midnight keeps DST out of it.
export const addDays = (day: string, days: number) =>
  new Date(Date.parse(`${day}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);

/** 0 = Sunday … 6 = Saturday. */
export const weekdayOf = (day: string) => new Date(`${day}T00:00:00Z`).getUTCDay();

/** The heatmap shows 53 week columns, Sunday to Saturday, the last one holding today. */
export const ACTIVITY_HISTORY_WEEKS = 53;
export const activityHistoryStart = (today: string) =>
  addDays(today, -((ACTIVITY_HISTORY_WEEKS - 1) * 7 + weekdayOf(today)));
