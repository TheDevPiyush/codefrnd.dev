import {
  cohortRefundOpen,
  ErrorCode,
  TIER_NAMES,
  tierRank,
  type AdminPayment,
  type ApplicationStatus,
  type AdminPaymentsQuerySchema,
  type AdminPlan,
  type BillingOverview,
  type CheckoutOrder,
  type Entitlement,
  type GrantAccessSchema,
  type Page,
  type PaidTier,
  type PlanView,
  type Purchase,
  type Tier,
  type UpdatePlanSchema,
  type VerifyPaymentSchema,
} from "@codefrnd/shared";
import { Queue, Worker } from "bullmq";
import { Redis } from "ioredis";
import { z } from "zod";
import { env } from "../../env";
import { Prisma } from "../../generated/prisma/client";
import type { Tier as DbTier } from "../../generated/prisma/enums";
import { recordAudit } from "../../lib/audit";
import { cached, invalidate } from "../../lib/cache";
import { queueEmail } from "../../lib/email";
import { lower, upper } from "../../lib/enum-case";
import { AppError, notFound } from "../../lib/errors";
import { logger } from "../../lib/logger";
import { prisma } from "../../lib/prisma";
import { profileLimits, runLimitsCacheKey } from "../lab/lab.service";
import type { SessionProfile } from "../me/me.service";
import { cohortEmail } from "./cohort-emails";
import { accessTimes, entitlementOf, type MembershipTimes } from "./membership";
import {
  checkoutSignatureValid,
  razorpay,
  razorpayConfigured,
  type RazorpayPayment,
} from "./razorpay";

const PLANS_CACHE_KEY = "billing:plans";
const PLANS_TTL_SECONDS = 300;
const TIMES_TTL_SECONDS = 600;
const PAGE_SIZE = 30;
const MINUTE_MS = 60_000;

const timesCacheKey = (userId: string) => `billing:times:${userId}`;

/** Content the learner's tier doesn't include. The page shows what unlocks it. */
export const planRequired = (requiredTier: Tier) =>
  new AppError(ErrorCode.PlanRequired, `This is part of ${TIER_NAMES[requiredTier]}.`, {
    requiredTier,
  });

// ---- What a learner has

const paidTier = (tier: DbTier): PaidTier | null => (tier === "FREE" ? null : lower(tier));

/** Each learner's paid tiers, from their cohort enrolments and any admin grants. */
async function loadTimes(
  userIds: string[],
  db: Prisma.TransactionClient = prisma,
): Promise<Map<string, MembershipTimes>> {
  const [plans, grants, enrolments] = await Promise.all([
    db.plan.findMany({ select: { tier: true, accessDaysAfterEnd: true } }),
    db.membershipTime.findMany({ where: { userId: { in: userIds } } }),
    db.cohortApplication.findMany({
      where: { userId: { in: userIds }, status: "ENROLLED" },
      select: { userId: true, cohort: { select: { tier: true, endsAt: true } } },
    }),
  ]);
  const daysAfterEnd: Record<PaidTier, number> = { zs: 0, ss: 0 };
  for (const plan of plans) {
    const tier = paidTier(plan.tier);
    if (tier) daysAfterEnd[tier] = plan.accessDaysAfterEnd;
  }
  return new Map(
    userIds.map((userId) => [
      userId,
      accessTimes(
        enrolments.flatMap(({ userId: owner, cohort }) => {
          const tier = paidTier(cohort.tier);
          return owner === userId && tier ? [{ tier, endsAt: cohort.endsAt }] : [];
        }),
        grants.flatMap((grant) => {
          const tier = paidTier(grant.tier);
          return grant.userId === userId && tier ? [{ tier, until: grant.until }] : [];
        }),
        daysAfterEnd,
      ),
    ]),
  );
}

// The times are cached rather than the tier, so a tier that runs out shows as over at once.
export async function getEntitlement(userId: string): Promise<Entitlement> {
  const raw = await cached(timesCacheKey(userId), TIMES_TTL_SECONDS, async () =>
    Object.fromEntries(
      Object.entries((await loadTimes([userId])).get(userId) ?? {}).map(([tier, until]) => [
        tier,
        until?.toISOString() ?? null,
      ]),
    ),
  );
  const times = Object.fromEntries(
    Object.entries(raw).map(([tier, until]) => [tier, until === null ? null : new Date(until)]),
  ) as MembershipTimes;
  return entitlementOf(times, new Date());
}

export async function getEntitlements(userIds: string[]): Promise<Map<string, Entitlement>> {
  const times = await loadTimes(userIds);
  const now = new Date();
  return new Map(userIds.map((id) => [id, entitlementOf(times.get(id) ?? {}, now)]));
}

/** The runtime profile the learner's tier gives, for the lab. Null = the default limits. */
export async function tierRuntimeProfileId(userId: string): Promise<string | null> {
  const { tier } = await getEntitlement(userId);
  const plan = await prisma.plan.findUnique({
    where: { tier: upper(tier) },
    select: { runtimeProfileId: true },
  });
  return plan?.runtimeProfileId ?? null;
}

/** After anything that changes what these learners hold: enrolments, refunds, dates, grants. */
export async function dropEntitlements(userIds: string[]) {
  if (userIds.length === 0) return;
  await invalidate(...userIds.flatMap((id) => [timesCacheKey(id), runLimitsCacheKey(id)]));
}

// ---- Plans

export function getPlans(): Promise<PlanView[]> {
  return cached(PLANS_CACHE_KEY, PLANS_TTL_SECONDS, async () => {
    const plans = await prisma.plan.findMany();
    const views = await Promise.all(
      plans.map(async (plan): Promise<PlanView> => ({
        tier: lower(plan.tier),
        name: plan.name,
        tagline: plan.tagline,
        perks: plan.perks,
        limits: await profileLimits(plan.runtimeProfileId),
        accessDaysAfterEnd: plan.accessDaysAfterEnd,
      })),
    );
    return views.sort((a, b) => tierRank(a.tier) - tierRank(b.tier));
  });
}

// ---- Emails

/** Emails the applicant about the move their application just made. */
export async function notifyApplicant(applicationId: string, kind: ApplicationStatus | "refunded") {
  const application = await prisma.cohortApplication.findUnique({
    where: { id: applicationId },
    include: { cohort: true },
  });
  if (!application) return;
  const { cohort } = application;
  const plan = await prisma.plan.findUnique({
    where: { tier: cohort.tier },
    select: { name: true },
  });
  const email = cohortEmail(kind, {
    to: application.email,
    dashboardUrl: `${env.SITE_URL}/app/cohorts`,
    name: application.name,
    cohort: cohort.title,
    track: plan?.name ?? cohort.tier,
    pricePaise: cohort.pricePaise,
    startsAt: cohort.startsAt,
    timing: cohort.timing,
  });
  if (email) await queueEmail(email);
}

// ---- Paying for a cohort

/** Opens a Razorpay order for an application's cohort fee. The cohort side checks it may pay. */
export async function createCohortOrder(
  profile: SessionProfile,
  email: string | null,
  application: { id: string; tier: PaidTier; pricePaise: number; title: string },
): Promise<CheckoutOrder> {
  const paymentId = crypto.randomUUID();
  const order = await razorpay.createOrder({
    amount: application.pricePaise,
    receipt: paymentId,
    notes: { paymentId, userId: profile.id, applicationId: application.id },
  });
  await prisma.payment.create({
    data: {
      id: paymentId,
      userId: profile.id,
      cohortApplicationId: application.id,
      tier: upper(application.tier),
      label: application.title,
      amountPaise: application.pricePaise,
      razorpayOrderId: order.id,
    },
  });
  return {
    paymentId,
    orderId: order.id,
    keyId: env.RAZORPAY_KEY_ID ?? "",
    amountPaise: application.pricePaise,
    currency: "INR",
    description: `Cohort · ${application.title}`,
    prefill: { name: profile.displayName ?? profile.username, email },
  };
}

/**
 * Enrols a paid order's learner exactly once, however often it's reported: by Checkout, the
 * webhook and the reconcile job alike. An order that failed once can still be paid on a retry.
 */
async function grantPaid(orderId: string, razorpayPaymentId: string) {
  const paid = await prisma.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({ where: { razorpayOrderId: orderId } });
    if (!payment?.userId) return null;
    const { count } = await tx.payment.updateMany({
      where: { id: payment.id, status: { in: ["CREATED", "FAILED", "EXPIRED"] } },
      data: { status: "PAID", razorpayPaymentId, paidAt: new Date() },
    });
    if (count === 0) return null;
    if (payment.cohortApplicationId) {
      await tx.cohortApplication.updateMany({
        where: { id: payment.cohortApplicationId, status: { not: "ENROLLED" } },
        data: { status: "ENROLLED", paidAt: new Date() },
      });
    }
    await recordAudit(
      {
        actorId: payment.userId,
        action: "billing.payment.paid",
        targetType: "payment",
        targetId: payment.id,
        metadata: {
          tier: payment.tier,
          amountPaise: payment.amountPaise,
          applicationId: payment.cohortApplicationId,
        },
      },
      tx,
    );
    return payment;
  });
  if (!paid?.userId) return;
  await dropEntitlements([paid.userId]);
  if (paid.cohortApplicationId) await notifyApplicant(paid.cohortApplicationId, "enrolled");
}

/** Captures a payment the account didn't capture on its own, then grants it. True once paid. */
async function settle(payment: RazorpayPayment): Promise<boolean> {
  let current = payment;
  if (current.status === "authorized") {
    current = await razorpay.capture(current).catch(() => razorpay.payment(current.id));
  }
  if (current.status !== "captured" && current.status !== "refunded") return false;
  await grantPaid(current.order_id, current.id);
  return true;
}

export async function verifyCheckout(
  userId: string,
  { orderId, paymentId, signature }: z.output<typeof VerifyPaymentSchema>,
): Promise<Entitlement> {
  if (!checkoutSignatureValid(orderId, paymentId, signature)) {
    throw new AppError(ErrorCode.BadRequest, "We couldn't verify this payment.");
  }
  const payment = await prisma.payment.findUnique({ where: { razorpayOrderId: orderId } });
  if (!payment || payment.userId !== userId) throw notFound("Payment");
  const paid = await razorpay.payment(paymentId);
  if (paid.order_id !== orderId || !(await settle(paid))) {
    throw new AppError(
      ErrorCode.Conflict,
      "Your payment is still being confirmed. Your enrolment will show within a few minutes.",
    );
  }
  return getEntitlement(userId);
}

// ---- Refunds

const withCohort = {
  application: { select: { cohort: { select: { startsAt: true } } } },
} satisfies Prisma.PaymentInclude;
type PaymentWithCohort = Prisma.PaymentGetPayload<{ include: typeof withCohort }>;

const startsAtOf = (payment: PaymentWithCohort) => payment.application?.cohort.startsAt ?? null;

// A refund asked for once and failed goes through support, not the button again.
const selfRefundable = (payment: PaymentWithCohort) =>
  payment.status === "PAID" &&
  payment.paidAt !== null &&
  payment.razorpayPaymentId !== null &&
  payment.refundRequestedAt === null &&
  cohortRefundOpen(startsAtOf(payment), new Date());

export async function requestRefund(userId: string, id: string) {
  const payment = await prisma.payment.findFirst({ where: { id, userId }, include: withCohort });
  if (!payment) throw notFound("Purchase");
  const { razorpayPaymentId } = payment;
  if (!selfRefundable(payment) || !razorpayPaymentId) {
    throw new AppError(
      ErrorCode.Conflict,
      "This purchase can't be refunded from here anymore. Write to support if something went wrong.",
    );
  }
  const { count } = await prisma.payment.updateMany({
    where: { id, status: "PAID" },
    data: { status: "REFUND_PENDING", refundRequestedAt: new Date() },
  });
  if (count === 0) throw new AppError(ErrorCode.Conflict, "A refund is already on its way.");

  let refund;
  try {
    refund = await razorpay.refund(razorpayPaymentId, { paymentId: id });
  } catch (err) {
    await prisma.payment.update({
      where: { id },
      data: { status: "PAID", refundRequestedAt: null },
    });
    throw err;
  }
  await prisma.payment.update({ where: { id }, data: { razorpayRefundId: refund.id } });
  await recordAudit({
    actorId: userId,
    action: "billing.refund.request",
    targetType: "payment",
    targetId: id,
    metadata: { refundId: refund.id },
  });
  if (refund.status === "processed") await completeRefund(razorpayPaymentId, refund.id);
}

/**
 * The money is back with the learner: their enrolment is cancelled, and with it the tier. Refunds
 * made in the Razorpay dashboard land here too.
 */
async function completeRefund(razorpayPaymentId: string, refundId: string) {
  const refunded = await prisma.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({ where: { razorpayPaymentId } });
    if (!payment?.userId) return null;
    const { count } = await tx.payment.updateMany({
      where: { id: payment.id, status: { in: ["PAID", "REFUND_PENDING"] } },
      data: { status: "REFUNDED", refundedAt: new Date(), razorpayRefundId: refundId },
    });
    if (count === 0) return null;
    if (payment.cohortApplicationId) {
      await tx.cohortApplication.updateMany({
        where: { id: payment.cohortApplicationId, status: "ENROLLED" },
        data: { status: "CANCELLED" },
      });
    }
    await recordAudit(
      {
        actorId: payment.userId,
        action: "billing.refund.complete",
        targetType: "payment",
        targetId: payment.id,
        metadata: { refundId, tier: payment.tier, applicationId: payment.cohortApplicationId },
      },
      tx,
    );
    return payment;
  });
  if (!refunded?.userId) return;
  await dropEntitlements([refunded.userId]);
  if (refunded.cohortApplicationId) await notifyApplicant(refunded.cohortApplicationId, "refunded");
}

async function failRefund(razorpayPaymentId: string) {
  await prisma.payment.updateMany({
    where: { razorpayPaymentId, status: "REFUND_PENDING" },
    data: { status: "PAID" },
  });
}

// ---- Razorpay webhooks

const entity = <T extends z.ZodRawShape>(shape: T) =>
  z.object({ entity: z.object(shape) }).optional();

const WebhookSchema = z.object({
  event: z.string(),
  payload: z.object({
    payment: entity({ id: z.string(), order_id: z.string() }),
    refund: entity({ id: z.string(), payment_id: z.string() }),
  }),
});

export async function handleWebhook(body: unknown) {
  // Events we don't subscribe to, or don't act on, are acknowledged and ignored.
  const parsed = WebhookSchema.safeParse(body);
  if (!parsed.success) return;
  const { event, payload } = parsed.data;
  const payment = payload.payment?.entity;
  const refund = payload.refund?.entity;
  if (event === "order.paid" && payment) {
    await grantPaid(payment.order_id, payment.id);
  } else if (event === "payment.failed" && payment) {
    await prisma.payment.updateMany({
      where: { razorpayOrderId: payment.order_id, status: "CREATED" },
      data: { status: "FAILED" },
    });
  } else if (event === "refund.processed" && refund) {
    await completeRefund(refund.payment_id, refund.id);
  } else if (event === "refund.failed" && refund) {
    await failRefund(refund.payment_id);
  }
}

// ---- Reconciling what the webhook may have missed

/** Paid orders whose tab closed and whose webhook never came, refunds stuck pending, old orders. */
async function reconcile() {
  if (!razorpayConfigured()) return;
  const now = Date.now();
  const open = await prisma.payment.findMany({
    where: {
      status: { in: ["CREATED", "FAILED"] },
      createdAt: { lt: new Date(now - 10 * MINUTE_MS), gt: new Date(now - 24 * 60 * MINUTE_MS) },
    },
    take: 100,
  });
  for (const payment of open) {
    const { items } = await razorpay.orderPayments(payment.razorpayOrderId);
    const paid = items.find((p) => p.status === "captured" || p.status === "authorized");
    if (paid) await settle(paid);
  }
  await prisma.payment.updateMany({
    where: { status: "CREATED", createdAt: { lte: new Date(now - 24 * 60 * MINUTE_MS) } },
    data: { status: "EXPIRED" },
  });

  const refunding = await prisma.payment.findMany({
    where: {
      status: "REFUND_PENDING",
      razorpayRefundId: { not: null },
      refundRequestedAt: { lt: new Date(now - 30 * MINUTE_MS) },
    },
    take: 100,
  });
  for (const { razorpayRefundId } of refunding) {
    if (!razorpayRefundId) continue;
    const refund = await razorpay.getRefund(razorpayRefundId);
    if (refund.status === "processed") await completeRefund(refund.payment_id, refund.id);
    else if (refund.status === "failed") await failRefund(refund.payment_id);
  }
}

const BILLING_QUEUE = "billing";

export function startBillingJobs() {
  const connection = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });
  const queue = new Queue(BILLING_QUEUE, { connection });
  void queue
    .upsertJobScheduler("reconcile", { every: 10 * MINUTE_MS }, { name: "reconcile" })
    .catch((err: unknown) => {
      logger.error({ err }, "couldn't schedule billing reconcile");
    });
  const worker = new Worker(BILLING_QUEUE, reconcile, {
    connection: new Redis(env.REDIS_URL, { maxRetriesPerRequest: null }),
  });
  worker.on("failed", (_job, err) => {
    logger.error({ err }, "billing reconcile failed");
  });
  return { close: () => Promise.all([worker.close(), queue.close()]) };
}

// ---- Purchase history

function toPurchase(payment: PaymentWithCohort): Purchase {
  return {
    id: payment.id,
    tier: lower(payment.tier) as PaidTier,
    label: payment.label,
    amountPaise: payment.amountPaise,
    status: lower(payment.status),
    razorpayPaymentId: payment.razorpayPaymentId,
    createdAt: payment.createdAt.toISOString(),
    paidAt: payment.paidAt?.toISOString() ?? null,
    refundedAt: payment.refundedAt?.toISOString() ?? null,
    refundable: selfRefundable(payment),
    startsAt: startsAtOf(payment)?.toISOString() ?? null,
    refundFailed: payment.status === "PAID" && payment.refundRequestedAt !== null,
  };
}

export async function getBillingOverview(userId: string): Promise<BillingOverview> {
  const [entitlement, payments] = await Promise.all([
    getEntitlement(userId),
    prisma.payment.findMany({
      // Checkouts that were opened and never paid aren't purchases.
      where: { userId, status: { notIn: ["CREATED", "EXPIRED"] } },
      include: withCohort,
      orderBy: { createdAt: "desc" },
    }),
  ]);
  return { ...entitlement, purchases: payments.map(toPurchase) };
}

// ---- Admin

export async function getAdminPlans(): Promise<AdminPlan[]> {
  const plans = await prisma.plan.findMany();
  return plans
    .map((plan) => ({
      tier: lower(plan.tier),
      name: plan.name,
      tagline: plan.tagline,
      perks: plan.perks,
      runtimeProfileId: plan.runtimeProfileId,
      accessDaysAfterEnd: plan.accessDaysAfterEnd,
    }))
    .sort((a, b) => tierRank(a.tier) - tierRank(b.tier));
}

export async function updatePlan(
  actor: SessionProfile,
  tier: Tier,
  input: z.output<typeof UpdatePlanSchema>,
) {
  await prisma.$transaction(async (tx) => {
    await tx.plan.update({ where: { tier: upper(tier) }, data: input }).catch((err: unknown) => {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2003") {
        throw new AppError(ErrorCode.BadRequest, "That runtime profile doesn't exist");
      }
      throw err;
    });
    await recordAudit(
      { actorId: actor.id, action: "plan.update", targetType: "plan", targetId: tier },
      tx,
    );
  });
  // The days after a cohort ends, and the lab limits, change for everyone holding the tier.
  const holders = await prisma.cohortApplication.findMany({
    where: { status: "ENROLLED", cohort: { tier: upper(tier) } },
    select: { userId: true },
    distinct: ["userId"],
  });
  await Promise.all([
    invalidate(PLANS_CACHE_KEY),
    dropEntitlements(holders.map((row) => row.userId)),
  ]);
}

export async function listPayments({
  status,
  q,
  cursor,
}: z.output<typeof AdminPaymentsQuerySchema>): Promise<Page<AdminPayment>> {
  const rows = await prisma.payment.findMany({
    where: {
      ...(status && { status: upper(status) }),
      ...(q && {
        OR: [
          { razorpayOrderId: q },
          { razorpayPaymentId: q },
          { user: { username: { contains: q.toLowerCase() } } },
        ],
      }),
    },
    include: { ...withCohort, user: { select: { id: true, username: true } } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: PAGE_SIZE + 1,
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
  });
  const items = rows.slice(0, PAGE_SIZE);
  return {
    items: items.map((row) => ({
      ...toPurchase(row),
      user: row.user,
      razorpayOrderId: row.razorpayOrderId,
      refundRequestedAt: row.refundRequestedAt?.toISOString() ?? null,
    })),
    nextCursor: rows.length > PAGE_SIZE ? (items.at(-1)?.id ?? null) : null,
  };
}

/** Gives a learner a tier until a date without a payment (a gift, a make-good), or takes it back. */
export async function grantAccess(
  actor: SessionProfile,
  userId: string,
  { tier, until, reason }: z.output<typeof GrantAccessSchema>,
): Promise<Entitlement> {
  const exists = await prisma.profile.findUnique({ where: { id: userId }, select: { id: true } });
  if (!exists) throw notFound("User");
  const dbTier = upper(tier);
  await prisma.$transaction(async (tx) => {
    if (until) {
      await tx.membershipTime.upsert({
        where: { userId_tier: { userId, tier: dbTier } },
        create: { userId, tier: dbTier, until },
        update: { until },
      });
    } else {
      await tx.membershipTime.deleteMany({ where: { userId, tier: dbTier } });
    }
    await recordAudit(
      {
        actorId: actor.id,
        action: until ? "user.tier.grant" : "user.tier.remove",
        targetType: "user",
        targetId: userId,
        metadata: { tier, until, reason },
      },
      tx,
    );
  });
  await dropEntitlements([userId]);
  return getEntitlement(userId);
}
