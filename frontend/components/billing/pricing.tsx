"use client";

import {
  canAccess,
  tierRank,
  type PaidTier,
  type PassView,
  type PlanView,
  type RunLimits,
  type Tier,
} from "@codefrnd/shared";
import { CheckIcon, SparkleIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
import { TIER_ICONS, TIER_TEXT } from "@/components/billing/tier-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { ApiError } from "@/lib/api";
import {
  buyPass,
  formatDate,
  formatPrice,
  perMonthPaise,
  pricingQuery,
  TIER_NAMES,
} from "@/lib/billing";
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

// Free stays plain; the paid tiers wear their colour.
const CARD_STYLE: Record<Tier, string> = {
  free: "",
  gold: "border-tier-gold/50 bg-linear-to-b from-tier-gold/12 via-card to-card shadow-xl shadow-tier-gold/15",
  diamond:
    "border-tier-diamond/50 bg-linear-to-b from-tier-diamond/10 via-card to-card shadow-xl shadow-tier-diamond/15",
};

const BUY_STYLE: Record<PaidTier, string> = {
  gold: "bg-tier-gold text-background hover:bg-tier-gold/90",
  diamond: "bg-tier-diamond text-background hover:bg-tier-diamond/90",
};

/** How much less a month this pass costs on `tier` than the shortest pass. */
function saving(passes: PassView[], pass: PassView, tier: PaidTier) {
  const shortest = passes.find((p) => p.prices[tier]);
  const price = pass.prices[tier];
  const base = shortest?.prices[tier];
  if (!shortest || !price || !base || shortest === pass) return 0;
  const percent =
    1 - perMonthPaise(price.pricePaise, pass.days) / perMonthPaise(base.pricePaise, shortest.days);
  return Math.round(percent * 100);
}

export function Pricing() {
  const pricing = useQuery(pricingQuery);
  const { status, plan: current, openSignIn } = useAuth();
  const [chosen, setChosen] = useState<string | null>(null);
  const [buying, setBuying] = useState<PaidTier | null>(null);

  if (pricing.isPending) {
    return (
      <div className="grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-[30rem] rounded-3xl" />
        ))}
      </div>
    );
  }
  if (pricing.isError) {
    return (
      <p className="py-12 text-center text-muted-foreground">
        Couldn&apos;t load the plans. Check your connection and refresh.
      </p>
    );
  }

  const { plans, passes } = pricing.data;
  const pass = passes.find((p) => p.id === chosen) ?? passes[0] ?? null;

  async function buy(tier: PaidTier) {
    if (!pass) return;
    if (status !== "authenticated") {
      openSignIn({ returnTo: "/pricing" });
      return;
    }
    setBuying(tier);
    try {
      const paid = await buyPass(pass.id, tier, (message) => {
        toast.error("The payment didn't go through", { description: message });
      });
      if (paid) {
        toast.success(`${TIER_NAMES[paid.tier]} is on. Enjoy!`);
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full page load gives the app its cross-origin isolation back (see PRICING_HREF)
        window.location.assign("/app/purchases?upgraded=1");
        return;
      }
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Something went wrong. Please try again.",
      );
    }
    setBuying(null);
  }

  return (
    <div className="space-y-16">
      <div className="space-y-8">
        {passes.length > 1 && (
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
            <p className="text-sm font-medium">How long do you want it for?</p>
            <div
              role="radiogroup"
              aria-label="Pass length"
              className="flex flex-wrap justify-center gap-1 rounded-full border bg-card p-1 shadow-sm"
            >
              {passes.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={option === pass}
                  onClick={() => setChosen(option.id)}
                  className={cn(
                    "rounded-full px-5 py-2 text-sm font-semibold transition-colors",
                    option === pass
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid items-stretch gap-5 md:grid-cols-3">
          {plans.map((plan) => (
            <PlanCard
              key={plan.tier}
              plan={plan}
              pass={pass}
              saving={plan.tier !== "free" && pass ? saving(passes, pass, plan.tier) : 0}
              current={current}
              signedIn={status === "authenticated"}
              authLoading={status === "loading"}
              buying={buying}
              onBuy={(tier) => void buy(tier)}
              onStartFree={() => openSignIn({ returnTo: "/app" })}
            />
          ))}
        </div>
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

function PlanCard({
  plan,
  pass,
  saving,
  current,
  signedIn,
  authLoading,
  buying,
  onBuy,
  onStartFree,
}: {
  plan: PlanView;
  pass: PassView | null;
  saving: number;
  current: { tier: Tier; until: string | null };
  signedIn: boolean;
  authLoading: boolean;
  buying: PaidTier | null;
  onBuy: (tier: PaidTier) => void;
  onStartFree: () => void;
}) {
  const paid = plan.tier === "free" ? null : plan.tier;
  const price = paid && pass ? pass.prices[paid] : undefined;
  const isCurrent = signedIn && current.tier === plan.tier;
  const included = signedIn && !isCurrent && canAccess(current.tier, plan.tier);
  const Icon = paid ? TIER_ICONS[paid] : SparkleIcon;
  const iconClass = paid ? TIER_TEXT[paid] : "text-muted-foreground";

  let action;
  if (!paid) {
    action = (
      <Button
        variant="outline"
        className="w-full"
        disabled={signedIn || authLoading}
        onClick={onStartFree}
      >
        {isCurrent && <CheckIcon weight="bold" />}
        {isCurrent
          ? "Your plan"
          : signedIn
            ? `Included in ${TIER_NAMES[current.tier]}`
            : "Start for free"}
      </Button>
    );
  } else if (!price || !pass) {
    action = (
      <Button variant="outline" className="w-full" disabled>
        {pass ? `Not offered for ${pass.label}` : "Coming soon"}
      </Button>
    );
  } else if (included) {
    action = (
      <Button variant="outline" className="w-full" disabled>
        Included in {TIER_NAMES[current.tier]}
      </Button>
    );
  } else {
    action = (
      <Button
        className={cn("w-full", BUY_STYLE[paid])}
        disabled={authLoading || buying !== null}
        onClick={() => onBuy(paid)}
      >
        {buying === paid && <Spinner />}
        {isCurrent
          ? `Add ${pass.label}`
          : tierRank(current.tier) > 0 && signedIn
            ? `Upgrade to ${plan.name}`
            : `Get ${plan.name}`}
      </Button>
    );
  }

  return (
    <article
      className={cn(
        "relative flex flex-col gap-6 rounded-3xl border bg-card p-6",
        CARD_STYLE[plan.tier],
      )}
    >
      {paid && (isCurrent || paid === "diamond") && (
        <span
          className={cn(
            "absolute -top-3 left-6 rounded-full px-3 py-0.5 text-xs font-semibold text-background",
            paid === "gold" ? "bg-tier-gold" : "bg-tier-diamond",
          )}
        >
          {isCurrent ? "Your plan" : "Everything unlocked"}
        </span>
      )}

      <div className="space-y-3">
        <div className="flex items-center gap-2.5">
          <span
            className={cn(
              "grid size-10 place-items-center rounded-xl",
              paid ? "bg-background/80 shadow-xs" : "bg-muted",
            )}
          >
            <Icon weight="fill" className={cn("size-5", iconClass)} />
          </span>
          <h3 className="font-heading text-xl font-bold">{plan.name}</h3>
        </div>
        <p className="min-h-11 text-sm text-pretty text-muted-foreground">{plan.tagline}</p>
      </div>

      <div className="min-h-20 space-y-1">
        {!paid ? (
          <>
            <p className="font-heading text-4xl font-bold tracking-tight">₹0</p>
            <p className="text-sm text-muted-foreground">Free for as long as you like</p>
          </>
        ) : price && pass ? (
          <>
            <p className="flex flex-wrap items-baseline gap-x-1.5">
              <span className="font-heading text-4xl font-bold tracking-tight">
                {formatPrice(perMonthPaise(price.pricePaise, pass.days))}
              </span>
              <span className="text-muted-foreground">/ month</span>
              {saving >= 5 && (
                <span className="self-center rounded-full bg-success/10 px-2 py-0.5 text-xs font-semibold text-success">
                  Save {saving}%
                </span>
              )}
            </p>
            <p className="text-sm text-muted-foreground">
              {price.comparePaise && <s className="mr-1.5">{formatPrice(price.comparePaise)}</s>}
              <span className="font-medium text-foreground">
                {formatPrice(price.pricePaise)}
              </span>{" "}
              once for {pass.label}
            </p>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            {pass ? `${plan.name} isn't sold for ${pass.label}.` : `${plan.name} opens soon.`}
          </p>
        )}
      </div>

      {action}
      {isCurrent && current.until && (
        <p className="-mt-3 text-center text-xs text-muted-foreground">
          Active until {formatDate(current.until)}. More time starts when this ends.
        </p>
      )}

      <ul className="space-y-2.5 border-t pt-5 text-sm">
        {plan.perks.map((perk) => (
          <li key={perk} className="flex gap-2.5">
            <CheckIcon weight="bold" className={cn("mt-0.5 size-4 shrink-0", iconClass)} />
            {perk}
          </li>
        ))}
      </ul>
    </article>
  );
}
