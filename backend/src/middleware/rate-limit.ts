import type { RequestHandler } from "express";
import { ErrorCode } from "@codefrnd/shared";
import { AppError } from "../lib/errors";
import { logger } from "../lib/logger";
import { redis } from "../lib/redis";

interface WindowCount {
  count: number;
  retryAfterSeconds: number;
}

/** Counts one hit in a fixed window. Returns null when Redis is unavailable, so callers fail open. */
export async function consumeRateLimit(
  key: string,
  windowSeconds: number,
): Promise<WindowCount | null> {
  const nowSeconds = Math.floor(Date.now() / 1000);
  const windowKey = `rl:${key}:${Math.floor(nowSeconds / windowSeconds)}`;
  try {
    const count = await redis.incr(windowKey);
    if (count === 1) await redis.expire(windowKey, windowSeconds);
    return { count, retryAfterSeconds: windowSeconds - (nowSeconds % windowSeconds) };
  } catch (err) {
    logger.warn({ err, key: windowKey }, "rate limit check failed");
    return null;
  }
}

/**
 * Fixed-window limit per signed-in user, API key, or IP for anonymous requests.
 * Fails open without Redis.
 */
export function rateLimit(name: string, limit: number, windowSeconds: number): RequestHandler {
  return async (req, res, next) => {
    const who =
      req.auth?.userId ??
      (req.actor?.kind === "integration" ? `key:${req.actor.id}` : (req.ip ?? "unknown"));
    const hit = await consumeRateLimit(`${name}:${who}`, windowSeconds);
    if (!hit) {
      next();
      return;
    }

    res.setHeader("RateLimit-Limit", limit);
    res.setHeader("RateLimit-Remaining", Math.max(0, limit - hit.count));
    if (hit.count > limit) {
      res.setHeader("Retry-After", hit.retryAfterSeconds);
      next(new AppError(ErrorCode.RateLimited, "Too many requests, please slow down"));
      return;
    }
    next();
  };
}
