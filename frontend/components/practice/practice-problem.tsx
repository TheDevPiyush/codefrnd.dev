"use client";

import { ArrowLeftIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { PlanRequired, requiredTier } from "@/components/billing/plan-required";
import { PRACTICE_KINDS } from "@/components/practice/practice-list";
import { ProblemWorkspace } from "@/components/practice/problem-workspace";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api";
import { problemQuery } from "@/lib/practice";

export function PracticeProblem({ slug }: { slug: string }) {
  const problem = useQuery(problemQuery(slug));

  if (problem.data) {
    const backHref = PRACTICE_KINDS[problem.data.kind === "drill" ? "drill" : "puzzle"].href;
    return <ProblemWorkspace key={slug} problem={problem.data} backHref={backHref} />;
  }

  const tier = requiredTier(problem.error);
  if (tier) {
    return (
      <PlanRequired
        tier={tier}
        what="problem"
        back={{ href: "/app/practice", label: "Back to practice" }}
      />
    );
  }

  if (problem.isError) {
    const missing = problem.error instanceof ApiError && problem.error.status === 404;
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-24 text-center">
        <h1 className="font-heading text-xl font-semibold">
          {missing ? "This problem isn't available" : "Couldn't load this problem"}
        </h1>
        <p className="text-muted-foreground">
          {missing
            ? "It may have been moved or taken down for changes."
            : "Check your connection and try again."}
        </p>
        <Button variant="outline" nativeButton={false} render={<Link href="/app/practice" />}>
          <ArrowLeftIcon />
          Back to practice
        </Button>
      </div>
    );
  }

  return (
    <div className="-m-4 flex h-[calc(100svh-3.5rem)] flex-col sm:-m-6 md:h-svh">
      <div className="flex h-12 items-center gap-3 border-b px-3">
        <Skeleton className="size-8 rounded-lg" />
        <Skeleton className="h-5 w-48" />
      </div>
      <div className="grid min-h-0 flex-1 gap-px md:grid-cols-[42%_1fr]">
        <div className="space-y-4 p-6">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-40 w-full rounded-2xl" />
        </div>
        <Skeleton className="m-2 hidden rounded-xl md:block" />
      </div>
    </div>
  );
}
