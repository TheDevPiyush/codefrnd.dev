import type { RequestHandler } from "express";
import { ErrorCode } from "@codefrnd/shared";
import { AppError } from "../lib/errors";
import { logger } from "../lib/logger";
import { redis } from "../lib/redis";

/** Fixed-window limit per signed-in user (or IP for anonymous requests). Fails open without Redis. */
export function rateLimit(name: string, limit: number, windowSeconds: number): RequestHandler {
  return async (req, res, next) => {
    const who = req.auth?.userId ?? req.ip ?? "unknown";
    const window = Math.floor(Date.now() / 1000 / windowSeconds);
    const key = `rl:${name}:${who}:${window}`;

    let count: number;
    try {
      count = await redis.incr(key);
      if (count === 1) await redis.expire(key, windowSeconds);
    } catch (err) {
      logger.warn({ err, key }, "rate limit check failed");
      next();
      return;
    }

    res.setHeader("RateLimit-Limit", limit);
    res.setHeader("RateLimit-Remaining", Math.max(0, limit - count));
    if (count > limit) {
      res.setHeader("Retry-After", windowSeconds - (Math.floor(Date.now() / 1000) % windowSeconds));
      next(new AppError(ErrorCode.RateLimited, "Too many requests, please slow down"));
      return;
    }
    next();
  };
}
