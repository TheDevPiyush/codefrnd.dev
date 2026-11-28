"use client";

import {
  APPLICATION_STATUS_LABELS,
  canAccess,
  type PlanView,
  type RunLimits,
  type Tier,
  type TrackView,
} from "@codefrnd/shared";
import { CalendarBlankIcon, CheckIcon, ClockIcon, SparkleIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/components/auth/auth-provider";
import { TIER_ICONS, TIER_TEXT } from "@/components/billing/tier-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cohortsQuery, COHORTS_HREF, formatDateTime, formatPrice, TIER_NAMES } from "@/lib/billing";
import { cn } from "@/lib/utils";

const LIMIT_ROWS: { label: string; help: string; value: (limits: RunLimits) => string }[] = [
  {
    label: "CPU time per run",
    help: "How long one program may compute before it's stopped.",
    value: (l) => `${l.runTimeoutMs / 1000} s`,
  },
  {
    label: "Time a run stays open",
    help: "Including the time it waits for you to type input.",
    value: (l) => `${Math.round(l.sessionTimeoutMs / 1000)} s`,
  },
  {
    label: "Memory",
    help: "How much memory one program can use.",
    value: (l) => `${l.memoryMb} MB`,
  },
  {
    label: "Daily CPU time",
    help: "All your runs in a day, added up. Resets at midnight UTC.",
    value: (l) =>
      l.dailyComputeSeconds === null
        ? "Unlimited"
        : `${Math.round(l.dailyComputeSeconds / 60)} min`,
  },
  {
    label: "Runs a minute",
    help: "How often you can start a run.",
    value: (l) => `${l.runsPerMinute}`,
  },
  {
    label: "Programs at once",
    help: "How many of your programs can run at the same time.",
    value: (l) => `${l.maxConcurrentRuns}`,
  },
];

// Free stays plain; the tracks wear their colour.
const CARD_STYLE: Record<Tier, string> = {
  free: "",
  zs: "border-tier-zs/50 bg-linear-to-b from-tier-zs/12 via-card to-card shadow-xl shadow-tier-zs/15",
  ss: "border-tier-ss/50 bg-linear-to-b from-tier-ss/10 via-card to-card shadow-xl shadow-tier-ss/15",
};

const APPLY_STYLE = {
  zs: "bg-tier-zs text-background hover:bg-tier-zs/90",
  ss: "bg-tier-ss text-background hover:bg-tier-ss/90",
} as const;

export function Pricing() {
  const { status, user, plan: current, openSignIn } = useAuth();
  const cohorts = useQuery(cohortsQuery(user?.id ?? null));

  if (cohorts.isPending) {
    return (
      <div className="grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-[30rem] rounded-3xl" />
        ))}
      </div>
    );
  }
  if (cohorts.isError) {
    return (
      <p className="py-12 text-center text-muted-foreground">
        Couldn&apos;t load the plans. Check your connection and refresh.
      </p>
    );
  }

  const { free, tracks } = cohorts.data;
  const plans = [free, ...tracks.map((track) => track.plan)];
  const signedIn = status === "authenticated";

  return (
    <div className="space-y-16">
      <div className="grid items-stretch gap-5 md:grid-cols-3">
        <FreeCard
          plan={free}
          current={current.tier}
          signedIn={signedIn}
          authLoading={status === "loading"}
          onStart={() => openSignIn({ returnTo: "/app" })}
        />
        {tracks.map((track) => (
          <TrackCard
            key={track.plan.tier}
            track={track}
            current={current.tier}
            signedIn={signedIn}
            onApply={() => openSignIn({ returnTo: "/app/cohorts" })}
          />
        ))}
      </div>

      <section aria-labelledby="lab-limits" className="space-y-6">
        <div className="mx-auto max-w-2xl space-y-2 text-center">
          <h2 id="lab-limits" className="font-heading text-2xl font-bold tracking-tight">
            Lab limits, explained
          </h2>
          <p className="text-pretty text-muted-foreground">
            Your code runs on our servers. These limits keep them fast and fair for everyone: how
            long and how much one run can use, and how much computing time you get each day.
          </p>
        </div>
        <div className="overflow-x-auto rounded-2xl border bg-card">
          <table className="w-full min-w-[34rem] text-sm">
            <thead>
              <tr className="border-b">
                <th scope="col" className="p-4 text-left font-medium text-muted-foreground">
                  Per learner
                </th>
                {plans.map((plan) => (
                  <th key={plan.tier} scope="col" className="p-4 text-center font-heading">
                    {plan.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {LIMIT_ROWS.map((row) => {
                const values = plans.map((plan) => row.value(plan.limits));
                return (
                  <tr key={row.label}>
                    <th scope="row" className="p-4 text-left font-normal">
                      <span className="font-medium">{row.label}</span>
                      <span className="block text-xs text-muted-foreground">{row.help}</span>
                    </th>
                    {values.map((value, i) => (
                      <td
                        key={plans[i]!.tier}
                        className={cn(
                          "p-4 text-center tabular-nums",
                          i > 0 && value !== values[i - 1] && "font-semibold text-highlight",
                        )}
                      >
                        {value}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function Perks({ plan, iconClass }: { plan: PlanView; iconClass: string }) {
  return (
    <ul className="space-y-2.5 border-t pt-5 text-sm">
      {plan.perks.map((perk) => (
        <li key={perk} className="flex gap-2.5">
          <CheckIcon weight="bold" className={cn("mt-0.5 size-4 shrink-0", iconClass)} />
          {perk}
        </li>
      ))}
    </ul>
  );
}

function FreeCard({
  plan,
  current,
  signedIn,
  authLoading,
  onStart,
}: {
  plan: PlanView;
  current: Tier;
  signedIn: boolean;
  authLoading: boolean;
  onStart: () => void;
}) {
  const isCurrent = signedIn && current === "free";
  return (
    <article className="relative flex flex-col gap-6 rounded-3xl border bg-card p-6">
      <div className="space-y-3">
        <div className="flex items-center gap-2.5">
          <span className="grid size-10 place-items-center rounded-xl bg-muted">
            <SparkleIcon weight="fill" className="size-5 text-muted-foreground" />
          </span>
          <h3 className="font-heading text-xl font-bold">{plan.name}</h3>
        </div>
        <p className="min-h-11 text-sm text-pretty text-muted-foreground">{plan.tagline}</p>
      </div>
      <div className="min-h-24 space-y-1">
        <p className="font-heading text-4xl font-bold tracking-tight">₹0</p>
        <p className="text-sm text-muted-foreground">Free for as long as you like</p>
      </div>
      <Button
        variant="outline"
        className="w-full"
        disabled={signedIn || authLoading}
        onClick={onStart}
      >
        {isCurrent && <CheckIcon weight="bold" />}
        {isCurrent
          ? "You're on Free"
          : signedIn
            ? `Included in ${TIER_NAMES[current]}`
            : "Start for free"}
      </Button>
      <Perks plan={plan} iconClass="text-muted-foreground" />
    </article>
  );
}

function TrackCard({
  track,
  current,
  signedIn,
  onApply,
}: {
  track: TrackView;
  current: Tier;
  signedIn: boolean;
  onApply: () => void;
}) {
  const { plan, cohort, application } = track;
  const tier = plan.tier === "free" ? "zs" : plan.tier;
  const Icon = TIER_ICONS[tier];
  const holds = signedIn && canAccess(current, tier);

  // /app is cross-origin isolated and this page isn't, so going there is a full page load.
  const action = !cohort ? (
    <Button variant="outline" className="w-full" disabled>
      Dates coming soon
    </Button>
  ) : !signedIn ? (
    <Button className={cn("w-full", APPLY_STYLE[tier])} onClick={onApply}>
      Apply for this cohort
    </Button>
  ) : (
    <Button
      className={cn("w-full", !application && APPLY_STYLE[tier])}
      variant={application ? "outline" : "default"}
      nativeButton={false}
      render={<a href="/app/cohorts" />}
    >
      {application
        ? `${APPLICATION_STATUS_LABELS[application.status]} · see status`
        : "Apply for this cohort"}
    </Button>
  );

  return (
    <article
      id={tier}
      className={cn(
        "relative flex flex-col gap-6 rounded-3xl border bg-card p-6",
        CARD_STYLE[tier],
      )}
    >
      {(holds || tier === "ss") && (
        <span
          className={cn(
            "absolute -top-3 left-6 rounded-full px-3 py-0.5 text-xs font-semibold text-background",
            tier === "zs" ? "bg-tier-zs" : "bg-tier-ss",
          )}
        >
          {holds ? (current === tier ? "Your cohort" : "Included") : "Real-world projects"}
        </span>
      )}

      <div className="space-y-3">
        <div className="flex items-center gap-2.5">
          <span className="grid size-10 place-items-center rounded-xl bg-background/80 shadow-xs">
            <Icon weight="fill" className={cn("size-5", TIER_TEXT[tier])} />
          </span>
          <h3 className="font-heading text-xl font-bold">{plan.name}</h3>
        </div>
        <p className="min-h-11 text-sm text-pretty text-muted-foreground">{plan.tagline}</p>
      </div>

      <div className="min-h-24 space-y-2">
        {cohort ? (
          <>
            <p className="flex flex-wrap items-baseline gap-x-2">
              <span className="font-heading text-4xl font-bold tracking-tight">
                {formatPrice(cohort.pricePaise)}
              </span>
              {cohort.comparePaise && (
                <s className="text-muted-foreground">{formatPrice(cohort.comparePaise)}</s>
              )}
            </p>
            <p className="text-sm text-muted-foreground">Paid once for the whole cohort</p>
            <p className="flex items-center gap-1.5 text-sm">
              <CalendarBlankIcon className={cn("size-4 shrink-0", TIER_TEXT[tier])} />
              {cohort.startsAt
                ? `Starts ${formatDateTime(cohort.startsAt)}`
                : "Start date coming soon"}
            </p>
            {cohort.timing && (
              <p className="flex items-center gap-1.5 text-sm">
                <ClockIcon className={cn("size-4 shrink-0", TIER_TEXT[tier])} />
                {cohort.timing}
              </p>
            )}
          </>
        ) : (
          <p className="rounded-2xl bg-background/60 p-3 text-sm text-pretty text-muted-foreground">
            A new cohort is being planned. Dates will be announced soon.
          </p>
        )}
      </div>

      <div className="space-y-2">
        {action}
        {/* A full page load: see COHORTS_HREF. */}
        <a
          href={`${COHORTS_HREF}#${tier}`}
          className="block text-center text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          What you&apos;ll learn
        </a>
      </div>

      <Perks plan={plan} iconClass={TIER_TEXT[tier]} />
    </article>
  );
}
