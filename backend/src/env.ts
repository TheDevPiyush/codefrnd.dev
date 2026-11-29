import { z } from "zod";

try {
  process.loadEnvFile();
} catch {
  // No .env file: rely on the real environment.
}

// An empty value (e.g. `RAZORPAY_KEY_ID=` copied from .env.example) counts as not set.
const optional = z
  .string()
  .trim()
  .optional()
  .transform((value) => value || undefined);

const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
  DATABASE_URL: z.url(),
  SUPABASE_URL: z.url(),
  SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  REDIS_URL: z.url().default("redis://127.0.0.1:6380"),
  CORS_ORIGINS: z
    .string()
    .default("http://localhost:3000")
    .transform((value) =>
      value
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean),
    ),
  TRUST_PROXY: z.coerce.number().int().min(0).default(1),
  // Optional: without them the app runs and checkout says payments aren't set up.
  RAZORPAY_KEY_ID: optional,
  RAZORPAY_KEY_SECRET: optional,
  RAZORPAY_WEBHOOK_SECRET: optional,
  // Optional: without it, emails are logged and skipped.
  RESEND_API_KEY: optional,
  EMAIL_FROM: optional.transform((value) => value ?? "CodeFrnd <hello@codefrnd.dev>"),
  /** Where links in emails point. */
  SITE_URL: optional.pipe(z.url().default("https://www.codefrnd.dev")),
});

const parsed = EnvSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid environment variables:\n" + z.prettifyError(parsed.error));
  process.exit(1);
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === "production";
