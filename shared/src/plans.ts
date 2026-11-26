import { z } from "zod";
import type { RunLimits } from "./lab";

/** A ladder: each tier includes everything the ones below it unlock. Everyone starts on free. */
export const TIERS = ["free", "gold", "diamond"] as const;
export type Tier = (typeof TIERS)[number];
export const PAID_TIERS = ["gold", "diamond"] as const satisfies readonly Tier[];
export type PaidTier = (typeof PAID_TIERS)[number];

export const tierRank = (tier: Tier) => TIERS.indexOf(tier);
export const canAccess = (tier: Tier, access: Tier) => tierRank(tier) >= tierRank(access);

/** A course's lesson at `index` (0-based): its first `freeLessons` are open to everyone. */
export const canOpenLesson = (
  tier: Tier,
  course: { access: Tier; freeLessons: number },
  index: number,
) => index < course.freeLessons || canAccess(tier, course.access);

/** How long after paying a learner can refund a pass themselves. */
export const REFUND_WINDOW_HOURS = 48;

export const refundableUntil = (paidAt: Date) =>
  new Date(paidAt.getTime() + REFUND_WINDOW_HOURS * 3_600_000);

export const PAYMENT_STATUSES = [
  "created",
  "paid",
  "failed",
  "expired",
  "refund_pending",
  "refunded",
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export interface PassPrice {
  pricePaise: number;
  /** Shown struck through. */
  comparePaise: number | null;
}

/** A length of time sold once, with what it costs on each paid tier. */
export interface PassView {
  id: string;
  label: string;
  days: number;
  /** A tier missing here isn't sold for this length. */
  prices: Partial<Record<PaidTier, PassPrice>>;
}

/** A tier as the pricing page shows it, with the lab limits it gives. */
export interface PlanView {
  tier: Tier;
  name: string;
  tagline: string;
  perks: string[];
  limits: RunLimits;
}

export interface PricingView {
  plans: PlanView[];
  /** Passes on sale, in order. */
  passes: PassView[];
}

export interface Purchase {
  id: string;
  tier: PaidTier;
  label: string;
  days: number;
  amountPaise: number;
  status: PaymentStatus;
  razorpayPaymentId: string | null;
  createdAt: string;
  paidAt: string | null;
  refundedAt: string | null;
  /** Set while the learner can still refund it themselves. */
  refundableUntil: string | null;
  /** A refund was asked for and Razorpay couldn't make it: support takes it from here. */
  refundFailed: boolean;
}

/** What the learner has: their tier now, and the time they hold on each paid tier. */
export interface Entitlement {
  tier: Tier;
  /** When the current tier ends. Null on free. */
  until: string | null;
  /** Paid tiers with time left, highest first. A lower one's time waits while a higher one runs. */
  times: { tier: PaidTier; until: string }[];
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

export const CreateOrderSchema = z.object({
  passId: z.string().min(1).max(64),
  tier: z.enum(PAID_TIERS),
});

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
});

const PriceSchema = z.object({
  pricePaise: z.number().int().min(100).max(10_000_000),
  comparePaise: z.number().int().min(100).max(10_000_000).nullable(),
});

export const PassInputSchema = z.object({
  label: z.string().trim().min(1).max(40),
  days: z.number().int().min(1).max(3650),
  /** Every paid tier has a price for every pass. */
  prices: z.object({ gold: PriceSchema, diamond: PriceSchema }) satisfies z.ZodType<
    Record<PaidTier, PassPrice>
  >,
  active: z.boolean(),
});
/** A sold pass keeps its length; only what's shown and charged next can change. */
export const PassPatchSchema = PassInputSchema.omit({ days: true }).partial();

/** The passes on sale, in their new order. */
export const PassOrderSchema = z.object({
  passes: z.array(z.string().min(1).max(64)).min(1).max(100),
});

/** Adds days to (or, negative, takes them from) a learner's tier, without a payment. */
export const AdjustTimeSchema = z.object({
  tier: z.enum(PAID_TIERS),
  days: z
    .number()
    .int()
    .min(-3650)
    .max(3650)
    .refine((days) => days !== 0, "Enter a number of days"),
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
}

export interface AdminPass extends PassView {
  active: boolean;
  position: number;
  /** Paid for and not refunded. */
  sold: number;
}

export interface AdminPricing {
  plans: AdminPlan[];
  /** Every pass, retired ones included. */
  passes: AdminPass[];
}

export interface AdminPayment extends Purchase {
  user: { id: string; username: string } | null;
  razorpayOrderId: string;
  refundRequestedAt: string | null;
}
