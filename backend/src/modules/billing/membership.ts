import { PAID_TIERS, tierRank, type Entitlement, type PaidTier } from "@codefrnd/shared";

/** When each paid tier a learner holds runs out. A tier missing has never been bought. */
export type MembershipTimes = Partial<Record<PaidTier, Date>>;

const DAY_MS = 86_400_000;

/**
 * Adds `days` of `tier`. It starts once the learner's time on this and every higher tier has run
 * out, and pushes their time on lower tiers back by as long, so that time waits instead of being
 * spent underneath. Negative `days` undoes a purchase the same way (a refund, an admin removal).
 */
export function addTime(
  times: MembershipTimes,
  tier: PaidTier,
  days: number,
  now: Date,
): MembershipTimes {
  const shift = days * DAY_MS;
  const result: MembershipTimes = { ...times };
  if (days > 0) {
    const ends = PAID_TIERS.filter((t) => tierRank(t) >= tierRank(tier)).map(
      (t) => times[t]?.getTime() ?? 0,
    );
    result[tier] = new Date(Math.max(now.getTime(), ...ends) + shift);
  } else if (times[tier]) {
    result[tier] = new Date(times[tier].getTime() + shift);
  }
  for (const lower of PAID_TIERS.filter((t) => tierRank(t) < tierRank(tier))) {
    const until = times[lower];
    if (until && until > now) result[lower] = new Date(until.getTime() + shift);
  }
  return result;
}

export function entitlementOf(times: MembershipTimes, now: Date): Entitlement {
  const running = PAID_TIERS.flatMap((tier) => {
    const until = times[tier];
    return until && until > now ? [{ tier, until: until.toISOString() }] : [];
  }).reverse();
  const current = running[0];
  return current
    ? { tier: current.tier, until: current.until, times: running }
    : { tier: "free", until: null, times: [] };
}
