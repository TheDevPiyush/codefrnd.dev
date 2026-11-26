import {
  AdjustTimeSchema,
  AdminPaymentsQuerySchema,
  CreateOrderSchema,
  ErrorCode,
  PassInputSchema,
  PassOrderSchema,
  PassPatchSchema,
  TIERS,
  UpdatePlanSchema,
  VerifyPaymentSchema,
} from "@codefrnd/shared";
import express, { Router } from "express";
import { z } from "zod";
import { AppError } from "../../lib/errors";
import { logger } from "../../lib/logger";
import { profileOf, requirePermission, requireProfile } from "../../middleware/auth";
import { rateLimit } from "../../middleware/rate-limit";
import {
  adjustTime,
  createPass,
  getAdminPricing,
  getBillingOverview,
  handleWebhook,
  listPayments,
  reorderPasses,
  getPricing,
  requestRefund,
  startCheckout,
  updatePass,
  updatePlan,
  verifyCheckout,
} from "./billing.service";
import { webhookSignatureValid } from "./razorpay";

export const billingRouter = Router();

// Public: the pricing page shows it to everyone.
billingRouter.get("/pricing", async (_req, res) => {
  res.json(await getPricing());
});

billingRouter.get("/me", requireProfile, async (req, res) => {
  res.json(await getBillingOverview(profileOf(req).id));
});

billingRouter.post(
  "/orders",
  requireProfile,
  rateLimit("billing-order", 10, 60),
  async (req, res) => {
    const input = CreateOrderSchema.parse(req.body);
    res.json(await startCheckout(profileOf(req), req.auth?.email ?? null, input));
  },
);

billingRouter.post("/verify", requireProfile, async (req, res) => {
  res.json(await verifyCheckout(profileOf(req).id, VerifyPaymentSchema.parse(req.body)));
});

billingRouter.post(
  "/payments/:id/refund",
  requireProfile,
  rateLimit("billing-refund", 5, 60),
  async (req, res) => {
    await requestRefund(profileOf(req).id, z.string().min(1).max(64).parse(req.params.id));
    res.status(204).end();
  },
);

/**
 * Razorpay's webhook. Mounted before the JSON parser: the signature covers the exact bytes.
 * Anything but a 2xx makes Razorpay retry, which the handlers are safe against.
 */
export const billingWebhookRouter = Router();

billingWebhookRouter.post("/", express.raw({ type: "*/*", limit: "1mb" }), async (req, res) => {
  const body = req.body as Buffer;
  const signature = req.header("x-razorpay-signature") ?? "";
  if (!Buffer.isBuffer(body) || !webhookSignatureValid(body, signature)) {
    logger.warn("razorpay webhook with a bad signature");
    throw new AppError(ErrorCode.BadRequest, "Bad signature");
  }
  await handleWebhook(JSON.parse(body.toString("utf8")));
  res.status(200).json({ ok: true });
});

export const billingAdminRouter = Router();
billingAdminRouter.use(requirePermission("plans:manage"));

billingAdminRouter.get("/pricing", async (_req, res) => {
  res.json(await getAdminPricing());
});

billingAdminRouter.put("/plans/:tier", async (req, res) => {
  const tier = z.enum(TIERS).parse(req.params.tier);
  await updatePlan(profileOf(req), tier, UpdatePlanSchema.parse(req.body));
  res.status(204).end();
});

billingAdminRouter.post("/passes", async (req, res) => {
  await createPass(profileOf(req), PassInputSchema.parse(req.body));
  res.status(201).end();
});

billingAdminRouter.put("/passes/order", async (req, res) => {
  await reorderPasses(profileOf(req), PassOrderSchema.parse(req.body));
  res.status(204).end();
});

billingAdminRouter.patch("/passes/:id", async (req, res) => {
  const id = z.string().min(1).max(64).parse(req.params.id);
  await updatePass(profileOf(req), id, PassPatchSchema.parse(req.body));
  res.status(204).end();
});

billingAdminRouter.get("/payments", async (req, res) => {
  res.json(await listPayments(AdminPaymentsQuerySchema.parse(req.query)));
});

billingAdminRouter.post("/users/:id/time", async (req, res) => {
  const userId = z.uuid().parse(req.params.id);
  res.json(await adjustTime(profileOf(req), userId, AdjustTimeSchema.parse(req.body)));
});
