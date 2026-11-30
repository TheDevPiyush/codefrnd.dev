"use client";

import type { Tier } from "@codefrnd/shared";
import { CodeIcon, LockOpenIcon, LockSimpleIcon, RocketLaunchIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { TIER_NAMES } from "@/lib/billing";
import { cn } from "@/lib/utils";

export const TIER_ICONS = { zs: CodeIcon, ss: RocketLaunchIcon } as const;

export const TIER_TEXT = { zs: "text-tier-zs", ss: "text-tier-ss" } as const;

export const TIER_SOFT = { zs: "bg-tier-zs/12", ss: "bg-tier-ss/12" } as const;

const TIER_CHIP = {
  zs: "bg-tier-zs/12 text-tier-zs",
  ss: "bg-tier-ss/12 text-tier-ss",
} as const;

/** Marks a cohort track's content (or a learner's tier). Free shows nothing unless `showFree`. */
export function TierBadge({
  tier,
  locked = false,
  showFree = false,
  className,
}: {
  tier: Tier;
  /** The learner's tier doesn't include it. */
  locked?: boolean;
  showFree?: boolean;
  className?: string;
}) {
  if (tier === "free") {
    return showFree ? (
      <Badge variant="secondary" className={className}>
        Free
      </Badge>
    ) : null;
  }
  const Icon = locked ? LockSimpleIcon : TIER_ICONS[tier];
  return (
    <Badge className={cn(TIER_CHIP[tier], className)}>
      <Icon weight="fill" />
      {TIER_NAMES[tier]}
    </Badge>
  );
}

/** Marks content anyone can open, so a first-time visitor sees they can just start. */
export function FreeBadge({ className }: { className?: string }) {
  return (
    <Badge className={cn("bg-success/10 text-success", className)}>
      <LockOpenIcon weight="fill" />
      Free
    </Badge>
  );
}
