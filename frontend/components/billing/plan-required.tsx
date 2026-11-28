"use client";

import type { PaidTier, Tier } from "@codefrnd/shared";
import { ArrowLeftIcon, CheckIcon, LockSimpleIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useAuth } from "@/components/auth/auth-provider";
import { TIER_ICONS, TIER_TEXT } from "@/components/billing/tier-badge";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { cohortsQuery, COHORTS_HREF, formatDate, formatPrice, TIER_NAMES } from "@/lib/billing";
import { cn } from "@/lib/utils";

/** The tier a 402 from the API asks for, or null for any other error. */
export function requiredTier(error: unknown): PaidTier | null {
  if (!(error instanceof ApiError) || error.status !== 402) return null;
  const tier = (error.details as { requiredTier?: Tier } | undefined)?.requiredTier;
  return tier === "zs" || tier === "ss" ? tier : null;
}

/** Shown in place of a lesson or problem the learner's tier doesn't include. */
export function PlanRequired({
  tier,
  what,
  back,
}: {
  tier: PaidTier;
  /** "lesson", "puzzle"… */
  what: string;
  back: { href: string; label: string };
}) {
  const { user } = useAuth();
  const cohorts = useQuery(cohortsQuery(user?.id ?? null));
  const track = cohorts.data?.tracks.find((t) => t.plan.tier === tier);
  const plan = track?.plan;
  const cohort = track?.cohort;
  const Icon = TIER_ICONS[tier];

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-5 py-20 text-center motion-safe:animate-in motion-safe:fade-in">
      <span className="relative grid size-16 place-items-center rounded-2xl bg-muted">
        <Icon weight="fill" className={cn("size-8", TIER_TEXT[tier])} />
        <span className="absolute -right-1.5 -bottom-1.5 grid size-7 place-items-center rounded-full border-4 border-background bg-foreground text-background">
          <LockSimpleIcon weight="fill" className="size-3" />
        </span>
      </span>
      <div className="space-y-2">
        <h1 className="font-heading text-2xl font-bold tracking-tight">
          This {what} is part of the {plan?.name ?? TIER_NAMES[tier]} cohort
        </h1>
        <p className="text-muted-foreground">
          {plan?.tagline ?? "Join the cohort to open it."}{" "}
          {cohort
            ? `The next batch${cohort.startsAt ? ` starts ${formatDate(cohort.startsAt)}` : " is open"}, for ${formatPrice(cohort.pricePaise)}.`
            : "A new batch is being planned."}
        </p>
      </div>
      {plan && plan.perks.length > 0 && (
        <ul className="w-full space-y-2 rounded-2xl border bg-card p-4 text-left text-sm">
          {plan.perks.map((perk) => (
            <li key={perk} className="flex gap-2">
              <CheckIcon weight="bold" className={cn("mt-0.5 size-4 shrink-0", TIER_TEXT[tier])} />
              {perk}
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="outline" nativeButton={false} render={<Link href={back.href} />}>
          <ArrowLeftIcon />
          {back.label}
        </Button>
        {/* A full page load: see COHORTS_HREF. */}
        <Button nativeButton={false} render={<a href={`${COHORTS_HREF}#${tier}`} />}>
          See the cohort
        </Button>
      </div>
    </div>
  );
}
