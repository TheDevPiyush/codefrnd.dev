import { PAID_TIERS, tierRank, type Entitlement, type PaidTier } from "@codefrnd/shared";

/** When each paid tier a learner holds runs out. Null: open-ended. A missing tier isn't held. */
export type MembershipTimes = Partial<Record<PaidTier, Date | null>>;

/** A cohort the learner paid for. Null `endsAt`: it has no end date yet. */
export interface Enrolment {
  tier: PaidTier;
  endsAt: Date | null;
}

/** A tier an admin gave until a date. */
export interface Grant {
  tier: PaidTier;
  until: Date;
}

const DAY_MS = 86_400_000;

const later = (a: Date | null | undefined, b: Date | null) =>
  a === null || b === null ? null : a === undefined || b > a ? b : a;

/**
 * Each tier lasts until the latest of its cohorts' end plus `daysAfterEnd`, and its grants. Worked
 * out on every read, so moving a cohort's end date or the days after it changes access at once.
 */
export function accessTimes(
  enrolments: Enrolment[],
  grants: Grant[],
  daysAfterEnd: Record<PaidTier, number>,
): MembershipTimes {
  const times: MembershipTimes = {};
  for (const { tier, endsAt } of enrolments) {
    const until = endsAt && new Date(endsAt.getTime() + daysAfterEnd[tier] * DAY_MS);
    times[tier] = later(times[tier], until);
  }
  for (const { tier, until } of grants) times[tier] = later(times[tier], until);
  return times;
}

export function entitlementOf(times: MembershipTimes, now: Date): Entitlement {
  const running = PAID_TIERS.flatMap((tier) => {
    const until = times[tier];
    return until === null || (until && until > now)
      ? [{ tier, until: until?.toISOString() ?? null }]
      : [];
  }).sort((a, b) => tierRank(b.tier) - tierRank(a.tier));
  const current = running[0];
  return current
    ? { tier: current.tier, until: current.until, times: running }
    : { tier: "free", until: null, times: [] };
}
