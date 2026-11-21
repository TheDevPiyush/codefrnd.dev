import { Redis } from "ioredis";
import { env } from "../env";
import { logger } from "./logger";

// Fails fast instead of queueing commands while Redis is down, so cache and rate limiting
// degrade to "no cache / no limit" rather than hanging requests. BullMQ opens its own connections.
export const redis = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: 1,
  enableOfflineQueue: false,
});

redis.on("error", (err) => {
  logger.warn({ err: err.message }, "redis error");
});
