"use client";

import type { Tier } from "@codefrnd/shared";
import { ArrowLeftIcon, CheckIcon, LockSimpleIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { TIER_ICONS, TIER_TEXT } from "@/components/billing/tier-badge";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { formatPrice, perMonthPaise, pricingQuery, PRICING_HREF, TIER_NAMES } from "@/lib/billing";
import { cn } from "@/lib/utils";

/** The tier a 402 from the API asks for, or null for any other error. */
export function requiredTier(error: unknown): Exclude<Tier, "free"> | null {
  if (!(error instanceof ApiError) || error.status !== 402) return null;
  const tier = (error.details as { requiredTier?: Tier } | undefined)?.requiredTier;
  return tier === "gold" || tier === "diamond" ? tier : null;
}

/** Shown in place of a lesson or problem the learner's plan doesn't include. */
export function PlanRequired({
  tier,
  what,
  back,
}: {
  tier: Exclude<Tier, "free">;
  /** "lesson", "puzzle"… */
  what: string;
  back: { href: string; label: string };
}) {
  const pricing = useQuery(pricingQuery);
  const plan = pricing.data?.plans.find((p) => p.tier === tier);
  const monthly = (pricing.data?.passes ?? []).flatMap((pass) => {
    const price = pass.prices[tier];
    return price ? [perMonthPaise(price.pricePaise, pass.days)] : [];
  });
  const cheapest = monthly.length ? Math.min(...monthly) : null;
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
          This {what} is part of {plan?.name ?? TIER_NAMES[tier]}
        </h1>
        <p className="text-muted-foreground">
          {plan?.tagline ?? "Upgrade your plan to open it."}
          {cheapest != null && <> From {formatPrice(cheapest)} a month, paid once.</>}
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
        {/* A full page load: see PRICING_HREF. */}
        <Button nativeButton={false} render={<a href={PRICING_HREF} />}>
          See plans
        </Button>
      </div>
    </div>
  );
}
