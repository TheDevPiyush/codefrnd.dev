"use client";

import { ActivityOverview } from "@/components/activity/activity-overview";
import { useAuth } from "@/components/auth/auth-provider";
import { ContinueLearning } from "@/components/courses/continue-learning";
import { ProgressOverview } from "@/components/progress/progress-overview";
import { RecentProjects } from "@/components/projects/recent-projects";

export default function AppHomePage() {
  const { profile } = useAuth();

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
        <ActivityOverview />
      </section>

      <section aria-labelledby="home-progress" className="space-y-4">
        <h2 id="home-progress" className="font-heading text-xl font-semibold">
          Your progress
        </h2>
        <ProgressOverview />
      </section>
    </div>
  );
}
