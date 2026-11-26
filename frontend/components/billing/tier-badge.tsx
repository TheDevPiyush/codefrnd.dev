"use client";

import type { Tier } from "@codefrnd/shared";
import { CrownSimpleIcon, DiamondIcon, LockSimpleIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { TIER_NAMES } from "@/lib/billing";
import { cn } from "@/lib/utils";

export const TIER_ICONS = { gold: CrownSimpleIcon, diamond: DiamondIcon } as const;

export const TIER_TEXT = { gold: "text-tier-gold", diamond: "text-tier-diamond" } as const;

const TIER_CHIP = {
  gold: "bg-tier-gold/12 text-tier-gold",
  diamond: "bg-tier-diamond/12 text-tier-diamond",
} as const;

/** Marks paid content (or a learner's plan). Free shows nothing unless `showFree`. */
export function TierBadge({
  tier,
  locked = false,
  showFree = false,
  className,
}: {
  tier: Tier;
  /** The learner's plan doesn't include it. */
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
