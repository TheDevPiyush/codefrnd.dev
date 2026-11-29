"use client";

import { useQuery } from "@tanstack/react-query";
import { ActivityHeatmap } from "@/components/activity/activity-heatmap";
import { StreakCard } from "@/components/activity/streak-card";
import { useAuth } from "@/components/auth/auth-provider";
import { Skeleton } from "@/components/ui/skeleton";
import { activityQuery } from "@/lib/queries";

const GRID = "grid gap-4 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]";

/** The streak flame beside the year's heatmap. */
export function ActivityOverview() {
  const { profile } = useAuth();
  // Coming back to the tab refreshes the streak if it is more than 10s old, so runs made
  // elsewhere (another tab, another device) show up and animate here.
  const activity = useQuery({ ...activityQuery, staleTime: 10_000, refetchOnWindowFocus: true });

  if (activity.isError) {
    return <p className="text-muted-foreground">Couldn&apos;t load your activity.</p>;
  }
  if (!activity.data || !profile) {
    return (
      <div className={GRID}>
        <Skeleton className="h-80 rounded-4xl" />
        <Skeleton className="h-80 rounded-4xl" />
      </div>
    );
  }
  return (
    <div className={GRID}>
      <StreakCard userId={profile.id} streak={activity.data.streak} />
      <ActivityHeatmap days={activity.data.days} today={activity.data.streak.today} />
    </div>
  );
}
