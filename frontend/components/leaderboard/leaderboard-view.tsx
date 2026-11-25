"use client";

import {
  LESSON_POINTS,
  SOLVE_POINTS,
  type Leaderboard,
  type LeaderboardEntry,
  type LeaderboardPeriod,
} from "@codefrnd/shared";
import { TrophyIcon } from "@phosphor-icons/react";
import {
  keepPreviousData,
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
import { UserAvatar } from "@/components/auth/user-avatar";
import { PanelTabs } from "@/components/practice/panel-tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { apiFetch, ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";

const PERIODS: { value: LeaderboardPeriod; label: string }[] = [
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
  { value: "all", label: "All time" },
];
const NO_POINTS: Record<LeaderboardPeriod, string> = {
  week: "No points this week",
  month: "No points this month",
  all: "No points yet",
};

const leaderboardQuery = (period: LeaderboardPeriod) =>
  queryOptions({
    queryKey: ["leaderboard", period],
    queryFn: () => apiFetch<Leaderboard>(`/leaderboard?period=${period}`),
  });

const COLUMNS =
  "grid grid-cols-[2.5rem_minmax(0,1fr)_4.5rem] items-center gap-3 sm:grid-cols-[2.5rem_minmax(0,1fr)_4.5rem_4.5rem_5rem]";

export function LeaderboardView() {
  const [period, setPeriod] = useState<LeaderboardPeriod>("week");
  const board = useQuery({ ...leaderboardQuery(period), placeholderData: keepPreviousData });
  const { profile } = useAuth();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-1">
        <h1 className="font-heading text-3xl font-bold tracking-tight">Leaderboard</h1>
        <p className="text-muted-foreground">
          Points for every first solve and every lesson. Harder problems, and fewer tries, earn
          more.
        </p>
      </header>

      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b">
        <PanelTabs value={period} onChange={setPeriod} tabs={PERIODS} />
        {board.data && <VisibilitySwitch hidden={board.data.me.hidden} />}
      </div>

      {board.isPending && (
        <div className="space-y-2">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-14 rounded-2xl" />
          ))}
        </div>
      )}
      {board.isError && (
        <p className="py-12 text-center text-muted-foreground">
          Couldn&apos;t load the leaderboard.
        </p>
      )}
      {board.data && (
        <div
          className={cn("space-y-3 transition-opacity", board.isPlaceholderData && "opacity-60")}
        >
          {board.data.entries.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-2xl border px-6 py-16 text-center">
              <TrophyIcon className="size-8 text-muted-foreground" />
              <p className="font-medium">{NO_POINTS[period]}</p>
              <p className="text-sm text-muted-foreground">
                Solve a puzzle or finish a lesson to take the first spot.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border">
              <div
                className={cn(
                  COLUMNS,
                  "border-b bg-muted/40 px-4 py-2 text-xs font-medium text-muted-foreground",
                )}
              >
                <span>Rank</span>
                <span>Learner</span>
                <span className="hidden text-right sm:block">Solved</span>
                <span className="hidden text-right sm:block">Lessons</span>
                <span className="text-right">Points</span>
              </div>
              <ol className="divide-y">
                {board.data.entries.map((entry) => (
                  <EntryRow
                    key={entry.user.username}
                    entry={entry}
                    isMe={entry.user.username === profile?.username}
                  />
                ))}
              </ol>
            </div>
          )}

          <MyStanding board={board.data} />

          <p className="text-center text-xs text-muted-foreground">
            First solves earn {SOLVE_POINTS.easy} (easy), {SOLVE_POINTS.medium} (medium) or{" "}
            {SOLVE_POINTS.hard} (hard) points, 10% less for each extra try down to half. A lesson
            earns {LESSON_POINTS}. Weeks start on Monday (UTC).
          </p>
        </div>
      )}
    </div>
  );
}

function RankBadge({ rank }: { rank: number | null }) {
  return (
    <span
      className={cn(
        "flex size-8 items-center justify-center rounded-xl text-sm font-semibold tabular-nums",
        rank !== null && rank <= 3 ? "bg-highlight/10 text-highlight" : "text-muted-foreground",
      )}
    >
      {rank ?? "–"}
    </span>
  );
}

function EntryRow({ entry, isMe }: { entry: LeaderboardEntry; isMe: boolean }) {
  const name = entry.user.displayName ?? entry.user.username;
  return (
    <li className={cn(COLUMNS, "px-4 py-3", isMe && "bg-highlight/5")}>
      <RankBadge rank={entry.rank} />
      <div className="flex min-w-0 items-center gap-3">
        <UserAvatar profile={entry.user} className="size-9" />
        <div className="min-w-0">
          <p className="truncate font-medium">
            {name}
            {isMe && <span className="ml-1.5 text-xs text-muted-foreground">(you)</span>}
          </p>
          <p className="truncate text-xs text-muted-foreground">@{entry.user.username}</p>
        </div>
      </div>
      <span className="hidden text-right text-sm tabular-nums sm:block">{entry.solved}</span>
      <span className="hidden text-right text-sm tabular-nums sm:block">{entry.lessons}</span>
      <span className="text-right font-heading font-semibold tabular-nums">{entry.points}</span>
    </li>
  );
}

/** The learner's own standing, kept in view at the bottom of the screen. */
function MyStanding({ board }: { board: Leaderboard }) {
  const { profile } = useAuth();
  if (!profile) return null;
  const { me } = board;
  const status = me.hidden
    ? "Hidden from the leaderboard"
    : me.rank === null
      ? "Earn a point to get on the board"
      : `Rank ${me.rank} of ${board.participants}`;

  return (
    <div
      className={cn(
        COLUMNS,
        "sticky bottom-4 rounded-2xl border bg-card/90 px-4 py-3 shadow-lg backdrop-blur",
      )}
    >
      <RankBadge rank={me.rank} />
      <div className="flex min-w-0 items-center gap-3">
        <UserAvatar profile={profile} className="size-9" />
        <div className="min-w-0">
          <p className="truncate font-medium">You</p>
          <p className="truncate text-xs text-muted-foreground">{status}</p>
        </div>
      </div>
      <span className="hidden text-right text-sm tabular-nums sm:block">{me.solved}</span>
      <span className="hidden text-right text-sm tabular-nums sm:block">{me.lessons}</span>
      <span className="text-right font-heading font-semibold tabular-nums">{me.points}</span>
    </div>
  );
}

function VisibilitySwitch({ hidden }: { hidden: boolean }) {
  const queryClient = useQueryClient();
  const toggle = useMutation({
    mutationFn: (show: boolean) =>
      apiFetch("/me/profile", {
        method: "PATCH",
        body: JSON.stringify({ showOnLeaderboard: show }),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["leaderboard"] }),
    onError: (err) =>
      toast.error(err instanceof ApiError ? err.message : "Couldn't change your visibility"),
  });
  const shown = toggle.isPending ? toggle.variables : !hidden;

  return (
    <label className="mb-2 flex cursor-pointer items-center gap-2.5 text-sm text-muted-foreground">
      Show me on the board
      <Switch
        size="sm"
        checked={shown}
        disabled={toggle.isPending}
        onCheckedChange={(checked) => toggle.mutate(checked)}
      />
    </label>
  );
}
