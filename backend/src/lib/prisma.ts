import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { env } from "../env";

/**
 * Runtime client. DATABASE_URL is Supabase's transaction pooler (port 6543), which suits a
 * long-running API with many short queries. Migrations use DIRECT_URL instead (prisma.config.ts).
 */
export const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: env.DATABASE_URL }),
});
