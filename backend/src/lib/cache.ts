import { logger } from "./logger";
import { redis } from "./redis";

export async function cached<T>(
  key: string,
  ttlSeconds: number,
  load: () => Promise<T>,
): Promise<T> {
  try {
    const hit = await redis.get(key);
    if (hit !== null) return JSON.parse(hit) as T;
  } catch (err) {
    logger.warn({ err, key }, "cache read failed");
  }

  const value = await load();
  redis.set(key, JSON.stringify(value), "EX", ttlSeconds).catch((err: unknown) => {
    logger.warn({ err, key }, "cache write failed");
  });
  return value;
}

export async function invalidate(...keys: string[]): Promise<void> {
  try {
    await redis.del(...keys);
  } catch (err) {
    logger.warn({ err, keys }, "cache invalidation failed");
  }
}
