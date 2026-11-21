import { defineConfig } from "prisma/config";

try {
  process.loadEnvFile();
} catch {
  // No .env file: rely on the real environment.
}

/**
 * The Prisma CLI (migrate, studio, introspection) connects through Supabase's *session* pooler /
 * direct connection (port 5432): migrations need session-level features that the transaction
 * pooler (port 6543, used by the running app via DATABASE_URL) doesn't support.
 * `url` is optional so `prisma generate` works without any env.
 */
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: process.env.DIRECT_URL ?? process.env.DATABASE_URL },
});
