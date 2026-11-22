import { RUN_POOLS } from "@codefrnd/shared";
import { z } from "zod";

try {
  process.loadEnvFile();
} catch {
  // no .env: use the real environment
}

const parsed = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
    REDIS_URL: z.url().default("redis://127.0.0.1:6380"),
    PISTON_URL: z.url().default("http://127.0.0.1:2000"),
    LAB_CONCURRENCY: z.coerce.number().int().min(1).max(64).default(8),
    LAB_POOLS: z
      .string()
      .default("standard")
      .transform((value) => value.split(",").map((pool) => pool.trim()))
      .pipe(z.array(z.enum(RUN_POOLS)).min(1)),
  })
  .safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:\n" + z.prettifyError(parsed.error));
  process.exit(1);
}

export const env = parsed.data;
