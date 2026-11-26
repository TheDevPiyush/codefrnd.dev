import type {
  BillingOverview,
  CheckoutOrder,
  Entitlement,
  PaidTier,
  PricingView,
  Tier,
} from "@codefrnd/shared";
import { queryOptions } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

/**
 * Checkout runs on /pricing, which is served without cross-origin isolation: Razorpay's iframe and
 * its UPI / 3-D Secure windows don't work under it. Link there with a plain <a> (a full page
 * load), never next/link, or the page keeps the isolation of the one before it.
 */
export const PRICING_HREF = "/pricing";

export const pricingQuery = queryOptions({
  queryKey: ["billing", "pricing"],
  queryFn: () => apiFetch<PricingView>("/billing/pricing"),
  staleTime: 5 * 60_000,
});

export const billingQuery = queryOptions({
  queryKey: ["billing", "me"],
  queryFn: () => apiFetch<BillingOverview>("/billing/me"),
});

export const TIER_NAMES: Record<Tier, string> = { free: "Free", gold: "Gold", diamond: "Diamond" };

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});
export const formatPrice = (paise: number) => inr.format(paise / 100);

/** What a price for `days` works out to over 30 days, in whole rupees. */
export const perMonthPaise = (pricePaise: number, days: number) =>
  Math.round(((pricePaise / days) * 30) / 100) * 100;

export const daysLeft = (until: string) =>
  Math.max(0, Math.ceil((new Date(until).getTime() - Date.now()) / 86_400_000));

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

interface RazorpaySuccess {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayCheckout {
  open(): void;
  on(
    event: "payment.failed",
    handler: (response: { error: { description?: string } }) => void,
  ): void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayCheckout;
  }
}

function loadCheckoutScript(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Couldn't load Razorpay Checkout"));
    document.head.append(script);
  });
}

/**
 * Buys a pass: makes the order, opens Razorpay Checkout and confirms the payment with the API.
 * Resolves with the new entitlement, or null when the learner closes Checkout.
 */
export async function buyPass(
  passId: string,
  tier: PaidTier,
  onFailedAttempt: (message: string) => void,
): Promise<Entitlement | null> {
  const [order] = await Promise.all([
    apiFetch<CheckoutOrder>("/billing/orders", {
      method: "POST",
      body: JSON.stringify({ passId, tier }),
    }),
    loadCheckoutScript(),
  ]);
  const paid = await new Promise<RazorpaySuccess | null>((resolve) => {
    const Checkout = window.Razorpay;
    if (!Checkout) throw new Error("Couldn't load Razorpay Checkout");
    const checkout = new Checkout({
      key: order.keyId,
      order_id: order.orderId,
      amount: order.amountPaise,
      currency: order.currency,
      name: "CodeFrnd",
      description: order.description,
      prefill: { name: order.prefill.name ?? undefined, email: order.prefill.email ?? undefined },
      notes: { paymentId: order.paymentId },
      handler: resolve,
      modal: { ondismiss: () => resolve(null) },
    });
    // Razorpay lets the learner try again in the same window, so a failure isn't the end.
    checkout.on("payment.failed", (response) =>
      onFailedAttempt(response.error.description ?? "The payment didn't go through."),
    );
    checkout.open();
  });
  if (!paid) return null;
  return apiFetch<Entitlement>("/billing/verify", {
    method: "POST",
    body: JSON.stringify({
      orderId: paid.razorpay_order_id,
      paymentId: paid.razorpay_payment_id,
      signature: paid.razorpay_signature,
    }),
  });
}
