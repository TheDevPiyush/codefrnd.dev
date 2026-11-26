import { createHmac, timingSafeEqual } from "node:crypto";
import { ErrorCode } from "@codefrnd/shared";
import { env } from "../../env";
import { AppError } from "../../lib/errors";
import { logger } from "../../lib/logger";

const API = "https://api.razorpay.com/v1";

export interface RazorpayPayment {
  id: string;
  order_id: string;
  status: "created" | "authorized" | "captured" | "refunded" | "failed";
  amount: number;
  currency: string;
}

export interface RazorpayRefund {
  id: string;
  payment_id: string;
  status: "pending" | "processed" | "failed";
}

export const razorpayConfigured = () => Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET);

async function call<T>(method: "GET" | "POST", path: string, body?: object): Promise<T> {
  if (!razorpayConfigured()) {
    throw new AppError(ErrorCode.UpstreamUnavailable, "Payments aren't set up yet.");
  }
  const auth = Buffer.from(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`).toString("base64");
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    logger.error({ status: res.status, path, detail }, "razorpay request failed");
    throw new AppError(
      ErrorCode.UpstreamUnavailable,
      "The payment service didn't respond. Please try again.",
    );
  }
  return (await res.json()) as T;
}

export const razorpay = {
  createOrder: (order: { amount: number; receipt: string; notes: Record<string, string> }) =>
    call<{ id: string }>("POST", "/orders", { ...order, currency: "INR" }),
  orderPayments: (orderId: string) =>
    call<{ items: RazorpayPayment[] }>("GET", `/orders/${orderId}/payments`),
  payment: (paymentId: string) => call<RazorpayPayment>("GET", `/payments/${paymentId}`),
  /** Accounts set to capture manually leave a paid order "authorized" until this is called. */
  capture: (payment: RazorpayPayment) =>
    call<RazorpayPayment>("POST", `/payments/${payment.id}/capture`, {
      amount: payment.amount,
      currency: payment.currency,
    }),
  refund: (paymentId: string, notes: Record<string, string>) =>
    call<RazorpayRefund>("POST", `/payments/${paymentId}/refund`, { speed: "normal", notes }),
  getRefund: (refundId: string) => call<RazorpayRefund>("GET", `/refunds/${refundId}`),
};

function signatureMatches(payload: string, secret: string, signature: string) {
  const expected = createHmac("sha256", secret).update(payload).digest();
  const given = Buffer.from(signature, "hex");
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** What Checkout returns proves the payment is for this order. */
export function checkoutSignatureValid(orderId: string, paymentId: string, signature: string) {
  const secret = env.RAZORPAY_KEY_SECRET;
  return secret !== undefined && signatureMatches(`${orderId}|${paymentId}`, secret, signature);
}

export function webhookSignatureValid(rawBody: Buffer, signature: string) {
  const secret = env.RAZORPAY_WEBHOOK_SECRET;
  return secret !== undefined && signatureMatches(rawBody.toString("utf8"), secret, signature);
}
