import type { HealthResponse } from "@codefrnd/shared";
import { prisma } from "../../lib/prisma";
import { redis } from "../../lib/redis";
import { labWorkersOnline } from "../lab/lab.service";

const isUp = (check: Promise<unknown>) =>
  check.then(
    () => "up" as const,
    () => "down" as const,
  );

export async function getHealth(): Promise<HealthResponse> {
  const [db, redisStatus, lab] = await Promise.all([
    isUp(prisma.$queryRaw`SELECT 1`),
    isUp(redis.ping()),
    labWorkersOnline().then(
      (count) => (count > 0 ? ("up" as const) : ("down" as const)),
      () => "down" as const,
    ),
  ]);
  return {
    status: db === "up" && redisStatus === "up" && lab === "up" ? "ok" : "degraded",
    db,
    redis: redisStatus,
    lab,
    uptimeSeconds: Math.round(process.uptime()),
  };
}
