"use client";

import { APPLICATION_STATUS_LABELS, type PaidTier } from "@codefrnd/shared";
import {
  CalendarBlankIcon,
  ClockIcon,
  HammerIcon,
  HourglassMediumIcon,
} from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/components/auth/auth-provider";
import { TIER_TEXT } from "@/components/billing/tier-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cohortsQuery, formatDateTime, formatPrice } from "@/lib/billing";
import { cn } from "@/lib/utils";

const APPLY_STYLE: Record<PaidTier, string> = {
  zs: "bg-tier-zs text-background hover:bg-tier-zs/90",
  ss: "bg-tier-ss text-background hover:bg-tier-ss/90",
};

function useTrack(tier: PaidTier) {
  const { user } = useAuth();
  const cohorts = useQuery(cohortsQuery(user?.id ?? null));
  return { cohorts, track: cohorts.data?.tracks.find((t) => t.plan.tier === tier) };
}

/**
 * Apply goes to the dashboard, signing in first if needed. /app is cross-origin isolated and the
 * cohort pages aren't, so it's a full page load.
 */
export function ApplyButton({ tier, className }: { tier: PaidTier; className?: string }) {
  const { status, openSignIn } = useAuth();
  const { track } = useTrack(tier);
  const application = track?.application;

  if (track && !track.cohort) {
    return (
      <Button size="lg" variant="outline" className={className} disabled>
        Applications open soon
      </Button>
    );
  }
  if (status !== "authenticated") {
    return (
      <Button
        size="lg"
        className={cn(APPLY_STYLE[tier], className)}
        disabled={status === "loading"}
        onClick={() => openSignIn({ returnTo: "/app/cohorts" })}
      >
        Apply now
      </Button>
    );
  }
  return (
    <Button
      size="lg"
      variant={application ? "outline" : "default"}
      className={cn(!application && APPLY_STYLE[tier], className)}
      nativeButton={false}
      render={<a href="/app/cohorts" />}
    >
      {application ? `${APPLICATION_STATUS_LABELS[application.status]} · see status` : "Apply now"}
    </Button>
  );
}

/** The track's active cohort: when, how often, what it costs, or that one is being planned. */
export function NextBatch({ tier }: { tier: PaidTier }) {
  const { cohorts, track } = useTrack(tier);
  const cohort = track?.cohort;

  if (cohorts.isPending) return <Skeleton className="h-44 rounded-3xl" />;

  return (
    <div className="flex flex-col gap-5 rounded-3xl border bg-card p-6 shadow-sm sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1 space-y-3">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Next batch
        </p>
        {cohort ? (
          <>
            <p className="font-heading text-xl font-bold">{cohort.title}</p>
            <ul className="space-y-1.5 text-sm">
              <li className="flex items-center gap-2">
                <CalendarBlankIcon className={cn("size-4 shrink-0", TIER_TEXT[tier])} />
                {cohort.startsAt
                  ? `Starts ${formatDateTime(cohort.startsAt)}`
                  : "Start date coming soon"}
              </li>
              {cohort.timing && (
                <li className="flex items-center gap-2">
                  <ClockIcon className={cn("size-4 shrink-0", TIER_TEXT[tier])} />
                  {cohort.timing}
                </li>
              )}
              {cohort.project && (
                <li className="flex items-center gap-2">
                  <HammerIcon className={cn("size-4 shrink-0", TIER_TEXT[tier])} />
                  This batch builds: {cohort.project}
                </li>
              )}
            </ul>
          </>
        ) : (
          <p className="flex items-start gap-2 text-pretty text-muted-foreground">
            <HourglassMediumIcon className="mt-0.5 size-5 shrink-0" />A new cohort is being planned.
            Dates will be announced soon.
          </p>
        )}
      </div>
      <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
        {cohort && (
          <p className="flex items-baseline gap-2">
            {cohort.comparePaise && (
              <s className="text-muted-foreground">{formatPrice(cohort.comparePaise)}</s>
            )}
            <span className="font-heading text-3xl font-bold">
              {formatPrice(cohort.pricePaise)}
            </span>
          </p>
        )}
        {cohort && <p className="text-xs text-muted-foreground">Paid once, after we review</p>}
        <ApplyButton tier={tier} />
      </div>
    </div>
  );
}

/** One line for a teaser card: when the track's next batch starts, and its fee. */
export function NextBatchLine({ tier }: { tier: PaidTier }) {
  const { cohorts, track } = useTrack(tier);
  const cohort = track?.cohort;
  if (cohorts.isPending) return <Skeleton className="h-5 w-48" />;
  return (
    <p className="flex items-center gap-2 text-sm">
      <CalendarBlankIcon className={cn("size-4 shrink-0", TIER_TEXT[tier])} />
      {cohort
        ? `${cohort.startsAt ? `Next batch starts ${formatDateTime(cohort.startsAt)}` : "Next batch open now"} · ${formatPrice(cohort.pricePaise)}`
        : "Next batch being planned · dates soon"}
    </p>
  );
}
