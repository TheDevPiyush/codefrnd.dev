import {
  addDays,
  LEADERBOARD_PERIODS,
  weekdayOf,
  type Leaderboard,
  type LeaderboardEntry,
  type LeaderboardPeriod,
} from "@codefrnd/shared";
import type { Prisma } from "../../generated/prisma/client";
import { logger } from "../../lib/logger";
import { prisma } from "../../lib/prisma";
import { redis } from "../../lib/redis";

// Scores are the points on ActivityDay, summed over the period. Postgres stays the source of
// truth: each board is rebuilt from it at most once a minute into Redis, as a sorted set of every
// visible learner (for ranks) and the top entries as JSON (for the page).

const TOP = 50;
const BOARD_TTL_SECONDS = 60;

interface Board {
  entries: LeaderboardEntry[];
  participants: number;
}

/** Periods follow UTC calendar weeks (from Monday) and months. */
function periodStart(period: LeaderboardPeriod) {
  const today = new Date().toISOString().slice(0, 10);
  if (period === "all") return null;
  if (period === "month") return `${today.slice(0, 7)}-01`;
  return addDays(today, -((weekdayOf(today) + 6) % 7));
}

const boardKey = (period: LeaderboardPeriod) =>
  `leaderboard:${period}:${periodStart(period) ?? "all"}`;

const inPeriod = (start: string | null): Prisma.ActivityDayWhereInput =>
  start ? { day: { gte: new Date(`${start}T00:00:00Z`) } } : {};

const standingOf = (sum: {
  points: number | null;
  puzzles: number | null;
  drills: number | null;
  lessons: number | null;
}) => ({
  points: sum.points ?? 0,
  solved: (sum.puzzles ?? 0) + (sum.drills ?? 0),
  lessons: sum.lessons ?? 0,
});

/** Competition ranking over points sorted high to low: equal points share a rank. */
function rankAmong(sortedPoints: number[], points: number) {
  const ahead = sortedPoints.findIndex((p) => p <= points);
  return (ahead === -1 ? sortedPoints.length : ahead) + 1;
}

async function buildBoard(period: LeaderboardPeriod, key: string) {
  const totals = await prisma.activityDay.groupBy({
    by: ["userId"],
    where: {
      ...inPeriod(periodStart(period)),
      points: { gt: 0 },
      user: { showOnLeaderboard: true },
    },
    _sum: { points: true, puzzles: true, drills: true, lessons: true },
  });
  const standings = totals
    .map((row) => ({ userId: row.userId, ...standingOf(row._sum) }))
    .sort((a, b) => b.points - a.points);
  const sortedPoints = standings.map((s) => s.points);

  const top = standings.slice(0, TOP);
  const profiles = await prisma.profile.findMany({
    where: { id: { in: top.map((s) => s.userId) } },
    select: { id: true, username: true, displayName: true, avatarUrl: true },
  });
  const byId = new Map(profiles.map(({ id, ...user }) => [id, user]));
  const board: Board = {
    entries: top.flatMap(({ userId, ...standing }) => {
      const user = byId.get(userId);
      return user ? [{ rank: rankAmong(sortedPoints, standing.points), user, ...standing }] : [];
    }),
    participants: standings.length,
  };

  const write = redis.multi().del(key);
  for (let i = 0; i < standings.length; i += 1000) {
    write.zadd(key, ...standings.slice(i, i + 1000).flatMap((s) => [s.points, s.userId]));
  }
  // The set outlives the JSON a little, so a rank is never read from a board that just expired.
  write
    .expire(key, BOARD_TTL_SECONDS + 30)
    .set(`${key}:top`, JSON.stringify(board), "EX", BOARD_TTL_SECONDS);
  write.exec().catch((err: unknown) => {
    logger.warn({ err, key }, "leaderboard write failed");
  });

  return { board, sortedPoints };
}

async function cachedBoard(key: string): Promise<Board | null> {
  try {
    const hit = await redis.get(`${key}:top`);
    return hit ? (JSON.parse(hit) as Board) : null;
  } catch (err) {
    logger.warn({ err, key }, "leaderboard read failed");
    return null;
  }
}

export async function getLeaderboard(
  userId: string,
  period: LeaderboardPeriod,
): Promise<Leaderboard> {
  const key = boardKey(period);
  // The learner's own standing is read live, so a solve shows up at once for them.
  const [cached, mine, profile] = await Promise.all([
    cachedBoard(key),
    prisma.activityDay.aggregate({
      where: { userId, ...inPeriod(periodStart(period)) },
      _sum: { points: true, puzzles: true, drills: true, lessons: true },
    }),
    prisma.profile.findUniqueOrThrow({
      where: { id: userId },
      select: { showOnLeaderboard: true },
    }),
  ]);
  const me = standingOf(mine._sum);
  const hidden = !profile.showOnLeaderboard;
  const ranked = !hidden && me.points > 0;

  let board = cached;
  let rank: number | null = null;
  if (board) {
    if (ranked) rank = (await redis.zcount(key, `(${me.points}`, "+inf")) + 1;
  } else {
    const built = await buildBoard(period, key);
    board = built.board;
    if (ranked) rank = rankAmong(built.sortedPoints, me.points);
  }

  return { period, ...board, me: { ...me, rank, hidden } };
}

/** Someone joined or left the board: rebuild the current boards on their next read. */
export async function dropLeaderboards() {
  const keys = LEADERBOARD_PERIODS.map(boardKey);
  try {
    await redis.del(...keys, ...keys.map((key) => `${key}:top`));
  } catch (err) {
    logger.warn({ err }, "leaderboard invalidation failed");
  }
}
