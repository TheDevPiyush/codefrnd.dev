import {
  ErrorCode,
  PAID_TIERS,
  refundableUntil,
  tierRank,
  type AdjustTimeSchema,
  type AdminPayment,
  type AdminPaymentsQuerySchema,
  type AdminPricing,
  type BillingOverview,
  type CreateOrderSchema,
  type CheckoutOrder,
  type Entitlement,
  type Page,
  type PaidTier,
  type PassInputSchema,
  type PassOrderSchema,
  type PassPatchSchema,
  type PassView,
  type PlanView,
  type PricingView,
  type Purchase,
  type Tier,
  type UpdatePlanSchema,
  type VerifyPaymentSchema,
} from "@codefrnd/shared";
import { Queue, Worker } from "bullmq";
import { Redis } from "ioredis";
import { z } from "zod";
import { env } from "../../env";
import { Prisma, type Payment } from "../../generated/prisma/client";
import { recordAudit } from "../../lib/audit";
import { cached, invalidate } from "../../lib/cache";
import { lower, upper } from "../../lib/enum-case";
import { AppError, notFound } from "../../lib/errors";
import { logger } from "../../lib/logger";
import { prisma } from "../../lib/prisma";
import { profileLimits, runLimitsCacheKey } from "../lab/lab.service";
import type { SessionProfile } from "../me/me.service";
import { addTime, entitlementOf, type MembershipTimes } from "./membership";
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
  new AppError(
    ErrorCode.PlanRequired,
    `This is part of ${requiredTier === "gold" ? "Gold" : "Diamond"}.`,
    { requiredTier },
  );

// ---- What a learner has

async function loadTimes(
  userId: string,
  db: Prisma.TransactionClient = prisma,
): Promise<MembershipTimes> {
  const rows = await db.membershipTime.findMany({ where: { userId } });
  return Object.fromEntries(
    rows.flatMap((row) => (row.tier === "FREE" ? [] : [[lower(row.tier), row.until]])),
  );
}

// The times are cached rather than the tier, so a tier that runs out shows as over at once.
export async function getEntitlement(userId: string): Promise<Entitlement> {
  const raw = await cached(timesCacheKey(userId), TIMES_TTL_SECONDS, async () =>
    Object.fromEntries(
      Object.entries(await loadTimes(userId)).map(([tier, until]) => [tier, until.toISOString()]),
    ),
  );
  const times = Object.fromEntries(
    Object.entries(raw).map(([tier, until]) => [tier, new Date(until)]),
  ) as MembershipTimes;
  return entitlementOf(times, new Date());
}

export async function getEntitlements(userIds: string[]): Promise<Map<string, Entitlement>> {
  const rows = await prisma.membershipTime.findMany({ where: { userId: { in: userIds } } });
  const now = new Date();
  return new Map(
    userIds.map((userId) => {
      const times = Object.fromEntries(
        rows
          .filter((row) => row.userId === userId && row.tier !== "FREE")
          .map((row) => [lower(row.tier), row.until]),
      ) as MembershipTimes;
      return [userId, entitlementOf(times, now)];
    }),
  );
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

/** Adds (or takes back) a tier's days. Locks the learner's row so purchases can't interleave. */
async function applyTime(
  tx: Prisma.TransactionClient,
  userId: string,
  tier: PaidTier,
  days: number,
) {
  await tx.$queryRaw`SELECT id FROM "Profile" WHERE id = ${userId}::uuid FOR UPDATE`;
  const next = addTime(await loadTimes(userId, tx), tier, days, new Date());
  for (const [paidTier, until] of Object.entries(next)) {
    const dbTier = upper(paidTier as PaidTier);
    await tx.membershipTime.upsert({
      where: { userId_tier: { userId, tier: dbTier } },
      create: { userId, tier: dbTier, until },
      update: { until },
    });
  }
}

const dropEntitlement = (userId: string) =>
  invalidate(timesCacheKey(userId), runLimitsCacheKey(userId));

// ---- Plans

const passInclude = { prices: true } satisfies Prisma.PassInclude;

function toPassView(pass: Prisma.PassGetPayload<{ include: typeof passInclude }>): PassView {
  return {
    id: pass.id,
    label: pass.label,
    days: pass.days,
    prices: Object.fromEntries(
      pass.prices.flatMap((price) =>
        price.tier === "FREE"
          ? []
          : [
              [
                lower(price.tier),
                { pricePaise: price.pricePaise, comparePaise: price.comparePaise },
              ],
            ],
      ),
    ),
  };
}

const passOrder = [
  { position: "asc" },
  { days: "asc" },
] satisfies Prisma.PassOrderByWithRelationInput[];

export function getPricing(): Promise<PricingView> {
  return cached(PLANS_CACHE_KEY, PLANS_TTL_SECONDS, async () => {
    const [plans, passes] = await Promise.all([
      prisma.plan.findMany(),
      prisma.pass.findMany({ where: { active: true }, include: passInclude, orderBy: passOrder }),
    ]);
    const views = await Promise.all(
      plans.map(async (plan): Promise<PlanView> => ({
        tier: lower(plan.tier),
        name: plan.name,
        tagline: plan.tagline,
        perks: plan.perks,
        limits: await profileLimits(plan.runtimeProfileId),
      })),
    );
    return {
      plans: views.sort((a, b) => tierRank(a.tier) - tierRank(b.tier)),
      passes: passes.map(toPassView),
    };
  });
}

// ---- Buying

export async function startCheckout(
  profile: SessionProfile,
  email: string | null,
  { passId, tier }: z.output<typeof CreateOrderSchema>,
): Promise<CheckoutOrder> {
  const price = await prisma.passPrice.findFirst({
    where: { passId, tier: upper(tier), pass: { active: true } },
    include: { pass: true, plan: { select: { name: true } } },
  });
  if (!price) throw notFound("Pass");
  const { pass } = price;
  const paymentId = crypto.randomUUID();
  const order = await razorpay.createOrder({
    amount: price.pricePaise,
    receipt: paymentId,
    notes: { paymentId, userId: profile.id, passId: pass.id, tier },
  });
  await prisma.payment.create({
    data: {
      id: paymentId,
      userId: profile.id,
      passId: pass.id,
      tier: price.tier,
      label: pass.label,
      days: pass.days,
      amountPaise: price.pricePaise,
      razorpayOrderId: order.id,
    },
  });
  return {
    paymentId,
    orderId: order.id,
    keyId: env.RAZORPAY_KEY_ID ?? "",
    amountPaise: price.pricePaise,
    currency: "INR",
    description: `${price.plan.name} · ${pass.label}`,
    prefill: { name: profile.displayName ?? profile.username, email },
  };
}

/**
 * Gives a paid order's time exactly once, however often it's reported: by Checkout, the webhook
 * and the reconcile job alike. An order that failed once can still be paid on a retry.
 */
async function grantPaid(orderId: string, razorpayPaymentId: string) {
  const userId = await prisma.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({ where: { razorpayOrderId: orderId } });
    if (!payment?.userId || payment.tier === "FREE") return null;
    const { count } = await tx.payment.updateMany({
      where: { id: payment.id, status: { in: ["CREATED", "FAILED", "EXPIRED"] } },
      data: { status: "PAID", razorpayPaymentId, paidAt: new Date() },
    });
    if (count === 0) return null;
    await applyTime(tx, payment.userId, lower(payment.tier), payment.days);
    await recordAudit(
      {
        actorId: payment.userId,
        action: "billing.payment.paid",
        targetType: "payment",
        targetId: payment.id,
        metadata: { tier: payment.tier, days: payment.days, amountPaise: payment.amountPaise },
      },
      tx,
    );
    return payment.userId;
  });
  if (userId) await dropEntitlement(userId);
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
      "Your payment is still being confirmed. Your plan will update within a few minutes.",
    );
  }
  return getEntitlement(userId);
}

// ---- Refunds

export async function requestRefund(userId: string, id: string) {
  const payment = await prisma.payment.findFirst({ where: { id, userId } });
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

// A refund asked for once and failed goes through support, not the button again.
const selfRefundable = (payment: Payment) =>
  payment.status === "PAID" &&
  payment.paidAt !== null &&
  payment.razorpayPaymentId !== null &&
  payment.refundRequestedAt === null &&
  refundableUntil(payment.paidAt) > new Date();

/**
 * The money is back with the learner: the pass's days come off. Refunds made in the Razorpay
 * dashboard land here too, and count as giving the whole pass back.
 */
async function completeRefund(razorpayPaymentId: string, refundId: string) {
  const userId = await prisma.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({ where: { razorpayPaymentId } });
    if (!payment?.userId || payment.tier === "FREE") return null;
    const { count } = await tx.payment.updateMany({
      where: { id: payment.id, status: { in: ["PAID", "REFUND_PENDING"] } },
      data: { status: "REFUNDED", refundedAt: new Date(), razorpayRefundId: refundId },
    });
    if (count === 0) return null;
    await applyTime(tx, payment.userId, lower(payment.tier), -payment.days);
    await recordAudit(
      {
        actorId: payment.userId,
        action: "billing.refund.complete",
        targetType: "payment",
        targetId: payment.id,
        metadata: { refundId, tier: payment.tier, days: payment.days },
      },
      tx,
    );
    return payment.userId;
  });
  if (userId) await dropEntitlement(userId);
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

function toPurchase(payment: Payment): Purchase {
  return {
    id: payment.id,
    tier: lower(payment.tier) as PaidTier,
    label: payment.label,
    days: payment.days,
    amountPaise: payment.amountPaise,
    status: lower(payment.status),
    razorpayPaymentId: payment.razorpayPaymentId,
    createdAt: payment.createdAt.toISOString(),
    paidAt: payment.paidAt?.toISOString() ?? null,
    refundedAt: payment.refundedAt?.toISOString() ?? null,
    refundableUntil:
      selfRefundable(payment) && payment.paidAt
        ? refundableUntil(payment.paidAt).toISOString()
        : null,
    refundFailed: payment.status === "PAID" && payment.refundRequestedAt !== null,
  };
}

export async function getBillingOverview(userId: string): Promise<BillingOverview> {
  const [entitlement, payments] = await Promise.all([
    getEntitlement(userId),
    prisma.payment.findMany({
      // Checkouts that were opened and never paid aren't purchases.
      where: { userId, status: { notIn: ["CREATED", "EXPIRED"] } },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  return { ...entitlement, purchases: payments.map(toPurchase) };
}

// ---- Admin

export async function getAdminPricing(): Promise<AdminPricing> {
  const [plans, passes, sold] = await Promise.all([
    prisma.plan.findMany(),
    prisma.pass.findMany({ include: passInclude, orderBy: passOrder }),
    prisma.payment.groupBy({
      by: ["passId"],
      where: { status: { in: ["PAID", "REFUND_PENDING"] } },
      _count: true,
    }),
  ]);
  return {
    plans: plans
      .map((plan) => ({
        tier: lower(plan.tier),
        name: plan.name,
        tagline: plan.tagline,
        perks: plan.perks,
        runtimeProfileId: plan.runtimeProfileId,
      }))
      .sort((a, b) => tierRank(a.tier) - tierRank(b.tier)),
    passes: passes.map((pass) => ({
      ...toPassView(pass),
      active: pass.active,
      position: pass.position,
      sold: sold.find((row) => row.passId === pass.id)?._count ?? 0,
    })),
  };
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
  await invalidate(PLANS_CACHE_KEY);
}

const priceRows = (prices: z.output<typeof PassInputSchema>["prices"]) =>
  PAID_TIERS.map((tier) => ({ tier: upper(tier), ...prices[tier] }));

export async function createPass(
  actor: SessionProfile,
  { prices, ...input }: z.output<typeof PassInputSchema>,
) {
  await prisma.$transaction(async (tx) => {
    const last = await tx.pass.aggregate({ _max: { position: true } });
    const pass = await tx.pass.create({
      data: {
        ...input,
        position: (last._max.position ?? -1) + 1,
        prices: { create: priceRows(prices) },
      },
    });
    await recordAudit(
      {
        actorId: actor.id,
        action: "pass.create",
        targetType: "pass",
        targetId: pass.id,
        metadata: { days: input.days, prices },
      },
      tx,
    );
  });
  await invalidate(PLANS_CACHE_KEY);
}

export async function updatePass(
  actor: SessionProfile,
  id: string,
  { prices, ...input }: z.output<typeof PassPatchSchema>,
) {
  await prisma.$transaction(async (tx) => {
    const before = await tx.pass.findUnique({ where: { id }, include: passInclude });
    if (!before) throw notFound("Pass");
    await tx.pass.update({ where: { id }, data: input });
    for (const row of prices ? priceRows(prices) : []) {
      await tx.passPrice.upsert({
        where: { passId_tier: { passId: id, tier: row.tier } },
        create: { passId: id, ...row },
        update: row,
      });
    }
    await recordAudit(
      {
        actorId: actor.id,
        action: "pass.update",
        targetType: "pass",
        targetId: id,
        metadata: {
          before: {
            active: before.active,
            prices: before.prices.map(({ tier, pricePaise }) => ({ tier, pricePaise })),
          },
          ...input,
          ...(prices && { prices }),
        },
      },
      tx,
    );
  });
  await invalidate(PLANS_CACHE_KEY);
}

export async function reorderPasses(
  actor: SessionProfile,
  { passes }: z.output<typeof PassOrderSchema>,
) {
  await prisma.$transaction(async (tx) => {
    for (const [position, id] of passes.entries()) {
      await tx.pass.updateMany({ where: { id }, data: { position } });
    }
    await recordAudit(
      { actorId: actor.id, action: "pass.reorder", targetType: "pass", metadata: { passes } },
      tx,
    );
  });
  await invalidate(PLANS_CACHE_KEY);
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
    include: { user: { select: { id: true, username: true } } },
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

/** Gives a learner days of a tier (a gift, a make-good), or takes them back, without a payment. */
export async function adjustTime(
  actor: SessionProfile,
  userId: string,
  { tier, days, reason }: z.output<typeof AdjustTimeSchema>,
): Promise<Entitlement> {
  const exists = await prisma.profile.findUnique({ where: { id: userId }, select: { id: true } });
  if (!exists) throw notFound("User");
  await prisma.$transaction(async (tx) => {
    await applyTime(tx, userId, tier, days);
    await recordAudit(
      {
        actorId: actor.id,
        action: days > 0 ? "user.tier.grant" : "user.tier.remove",
        targetType: "user",
        targetId: userId,
        metadata: { tier, days, reason },
      },
      tx,
    );
  });
  await dropEntitlement(userId);
  return getEntitlement(userId);
}
