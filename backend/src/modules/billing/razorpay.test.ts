import { expect, test } from "bun:test";

// Vectors made with `openssl dgst -sha256 -hmac`. The env is set before razorpay.ts reads it.
process.env.DATABASE_URL ??= "postgresql://test@localhost/test";
process.env.SUPABASE_URL ??= "https://test.supabase.co";
process.env.SUPABASE_PUBLISHABLE_KEY ??= "test";
process.env.RAZORPAY_KEY_SECRET = "test_secret";
process.env.RAZORPAY_WEBHOOK_SECRET = "whsec";
const { checkoutSignatureValid, webhookSignatureValid } = await import("./razorpay");

test("checkout signature: order|payment signed with the key secret", () => {
  const signature = "2d67c3fceac8e3487e54e2d6ea7815a350a8562ed56d521a80eb43a393e9ab52";
  expect(checkoutSignatureValid("order_IEIaMR65cu6nz3", "pay_IH4NVgf4Dreq1l", signature)).toBe(
    true,
  );
  expect(checkoutSignatureValid("order_other", "pay_IH4NVgf4Dreq1l", signature)).toBe(false);
  expect(checkoutSignatureValid("order_IEIaMR65cu6nz3", "pay_IH4NVgf4Dreq1l", "zz")).toBe(false);
});

test("webhook signature: the raw body signed with the webhook secret", () => {
  const body = Buffer.from('{"event":"order.paid"}');
  const signature = "9aa6d3ae7b4d73320d26267695c2750a28e729ccc215f97d6e3bae31a2465370";
  expect(webhookSignatureValid(body, signature)).toBe(true);
  expect(webhookSignatureValid(Buffer.from('{"event":"order.paid" }'), signature)).toBe(false);
});
