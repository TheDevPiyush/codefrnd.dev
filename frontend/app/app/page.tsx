"use client";

import { useQuery } from "@tanstack/react-query";
import { ActivityHeatmap } from "@/components/activity/activity-heatmap";
import { StreakCard } from "@/components/activity/streak-card";
import { useAuth } from "@/components/auth/auth-provider";
import { ContinueLearning } from "@/components/courses/continue-learning";
import { RecentProjects } from "@/components/projects/recent-projects";
import { Skeleton } from "@/components/ui/skeleton";
import { activityQuery } from "@/lib/queries";

const STREAK_GRID = "grid gap-4 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]";

export default function AppHomePage() {
  const { profile } = useAuth();
  // Coming back to the tab refreshes the streak if it is more than 10s old, so runs made
  // elsewhere (another tab, another device) show up and animate here.
  const activity = useQuery({ ...activityQuery, staleTime: 10_000, refetchOnWindowFocus: true });

  return (
    <div className="mx-auto max-w-6xl space-y-10">
      <header className="space-y-2">
        <h1 className="font-heading text-3xl font-bold tracking-tight">
          Welcome back{profile ? `, ${profile.displayName ?? profile.username}` : ""}
        </h1>
        <p className="text-muted-foreground">Pick up where you left off.</p>
      </header>

      <ContinueLearning />

      <section aria-labelledby="home-projects" className="space-y-4">
        <h2 id="home-projects" className="font-heading text-xl font-semibold">
          Jump back in
        </h2>
        <RecentProjects />
      </section>

      <section aria-labelledby="home-streak" className="space-y-4">
        <h2 id="home-streak" className="font-heading text-xl font-semibold">
          Your streak
        </h2>
        {activity.data && profile ? (
          <div className={STREAK_GRID}>
            <StreakCard userId={profile.id} streak={activity.data.streak} />
            <ActivityHeatmap days={activity.data.days} today={activity.data.streak.today} />
          </div>
        ) : activity.isError ? (
          <p className="text-muted-foreground">Couldn&apos;t load your activity.</p>
        ) : (
          <div className={STREAK_GRID}>
            <Skeleton className="h-80 rounded-4xl" />
            <Skeleton className="h-80 rounded-4xl" />
          </div>
        )}
      </section>
    </div>
  );
}
