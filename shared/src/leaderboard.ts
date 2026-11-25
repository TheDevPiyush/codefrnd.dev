import type { PublicUser } from "./types/api";
import type { Difficulty } from "./practice";

export const SOLVE_POINTS: Record<Difficulty, number> = { easy: 10, medium: 20, hard: 40 };
export const LESSON_POINTS = 5;

/**
 * Points for solving a puzzle or drill for the first time: full points on the first try, 10% less
 * for each extra attempt, never below half.
 */
export function solvePoints(difficulty: Difficulty, attempts: number) {
  return Math.round((SOLVE_POINTS[difficulty] * Math.max(5, 11 - attempts)) / 10);
}

export const LEADERBOARD_PERIODS = ["week", "month", "all"] as const;
export type LeaderboardPeriod = (typeof LEADERBOARD_PERIODS)[number];

export interface LeaderboardStanding {
  points: number;
  /** Puzzles and drills solved in the period. */
  solved: number;
  lessons: number;
}

export interface LeaderboardEntry extends LeaderboardStanding {
  rank: number;
  user: Omit<PublicUser, "id">;
}

export interface Leaderboard {
  period: LeaderboardPeriod;
  entries: LeaderboardEntry[];
  /** Everyone on the board with points in the period. */
  participants: number;
  me: LeaderboardStanding & {
    /** Null without points in the period, or while hidden. */
    rank: number | null;
    hidden: boolean;
  };
}
