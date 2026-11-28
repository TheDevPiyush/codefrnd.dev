import { z } from "zod";
import type { RunLimits } from "./lab";

/**
 * A ladder: each tier includes everything the ones below it unlock. Everyone starts on free; the
 * paid tiers are the two cohort tracks, Zero to Syntax and Syntax to Server.
 */
export const TIERS = ["free", "zs", "ss"] as const;
export type Tier = (typeof TIERS)[number];
export const PAID_TIERS = ["zs", "ss"] as const satisfies readonly Tier[];
export type PaidTier = (typeof PAID_TIERS)[number];

export const TIER_NAMES: Record<Tier, string> = {
  free: "Free",
  zs: "Zero to Syntax",
  ss: "Syntax to Server",
};
export const TIER_SHORT_NAMES: Record<Tier, string> = { free: "Free", zs: "ZS", ss: "SS" };

export const tierRank = (tier: Tier) => TIERS.indexOf(tier);
export const canAccess = (tier: Tier, access: Tier) => tierRank(tier) >= tierRank(access);

/** A course's lesson at `index` (0-based): its first `freeLessons` are open to everyone. */
export const canOpenLesson = (
  tier: Tier,
  course: { access: Tier; freeLessons: number },
  index: number,
) => index < course.freeLessons || canAccess(tier, course.access);

/** A cohort's fee can be refunded by the learner until the cohort starts (or has no date yet). */
export const cohortRefundOpen = (startsAt: Date | null, now: Date) =>
  startsAt === null || startsAt > now;

export const PAYMENT_STATUSES = [
  "created",
  "paid",
  "failed",
  "expired",
  "refund_pending",
  "refunded",
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

/** A tier as the pricing and cohort pages show it, with the lab limits it gives. */
export interface PlanView {
  tier: Tier;
  name: string;
  tagline: string;
  perks: string[];
  limits: RunLimits;
  /** How long a cohort's learners keep the tier after it ends. */
  accessDaysAfterEnd: number;
}

/** A cohort's fee, as the learner's purchase history shows it. */
export interface Purchase {
  id: string;
  tier: PaidTier;
  /** The cohort's title when it was bought. */
  label: string;
  amountPaise: number;
  status: PaymentStatus;
  razorpayPaymentId: string | null;
  createdAt: string;
  paidAt: string | null;
  refundedAt: string | null;
  /** The learner can still refund it themselves: it's paid and the cohort hasn't started. */
  refundable: boolean;
  /** When the cohort starts (and refunds close). Null: no date yet. */
  startsAt: string | null;
  /** A refund was asked for and Razorpay couldn't make it: support takes it from here. */
  refundFailed: boolean;
}

/** What the learner has: their tier now, and the time they hold on each paid tier. */
export interface Entitlement {
  tier: Tier;
  /** When the current tier ends. Null on free, or while its cohort has no end date. */
  until: string | null;
  /**
   * Paid tiers with time left, highest first. Null `until`: open-ended (the cohort has no end
   * date yet).
   */
  times: { tier: PaidTier; until: string | null }[];
}

export interface BillingOverview extends Entitlement {
  purchases: Purchase[];
}

/** What the page needs to open Razorpay Checkout. */
export interface CheckoutOrder {
  paymentId: string;
  orderId: string;
  keyId: string;
  amountPaise: number;
  currency: "INR";
  description: string;
  prefill: { name: string | null; email: string | null };
}

/** What Razorpay Checkout hands back on success. */
export const VerifyPaymentSchema = z.object({
  orderId: z.string().min(1).max(64),
  paymentId: z.string().min(1).max(64),
  signature: z.string().min(1).max(256),
});

export const UpdatePlanSchema = z.object({
  name: z.string().trim().min(1).max(40),
  tagline: z.string().trim().min(1).max(160),
  perks: z.array(z.string().trim().min(1).max(120)).max(12),
  /** Null = the default lab limits. */
  runtimeProfileId: z.string().min(1).max(64).nullable(),
  accessDaysAfterEnd: z.number().int().min(0).max(3650),
});

/** Gives a learner a paid tier until a date without a payment (a gift, a make-good), or, with a
 * null `until`, takes such a grant back. Cohort enrolments aren't touched. */
export const GrantAccessSchema = z.object({
  tier: z.enum(PAID_TIERS),
  until: z.iso.datetime().nullable(),
  reason: z.string().trim().min(3).max(200),
});

export const AdminPaymentsQuerySchema = z.object({
  status: z.enum(PAYMENT_STATUSES).optional(),
  /** Username, Razorpay order or payment id. */
  q: z.string().trim().max(100).optional(),
  cursor: z.string().max(64).optional(),
});

export interface AdminPlan {
  tier: Tier;
  name: string;
  tagline: string;
  perks: string[];
  runtimeProfileId: string | null;
  accessDaysAfterEnd: number;
}

export interface AdminPayment extends Purchase {
  user: { id: string; username: string } | null;
  razorpayOrderId: string;
  refundRequestedAt: string | null;
}
