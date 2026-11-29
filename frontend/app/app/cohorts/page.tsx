import type { Metadata } from "next";
import { LearnerCohorts } from "@/components/cohorts/learner-cohorts";

export const metadata: Metadata = { title: "Live cohorts" };

export default async function CohortsPage({ searchParams }: PageProps<"/app/cohorts">) {
  const { enrolled, track } = await searchParams;
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="space-y-1">
        <h1 className="font-heading text-3xl font-bold tracking-tight">Live cohorts</h1>
        <p className="max-w-3xl text-muted-foreground">
          Small batches that learn live with Piyush on video call. Apply here, we review it and get
          in touch, and once you pay you get the class link and the track&apos;s premium content.
        </p>
      </header>
      <LearnerCohorts
        enrolled={enrolled === "1"}
        track={track === "zs" || track === "ss" ? track : null}
      />
    </div>
  );
}
