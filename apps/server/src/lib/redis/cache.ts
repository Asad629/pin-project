import { getRedisConnection } from "./connection";

const DEFAULT_TTL = 300; // 5 minutes

export async function getCached<T>(key: string): Promise<T | null> {
  try {
    const redis = getRedisConnection();
    const data = await redis.get(key);
    if (!data) return null;
    return JSON.parse(data) as T;
  } catch {
    return null;
  }
}

export async function setCached<T>(
  key: string,
  data: T,
  ttl = DEFAULT_TTL,
): Promise<void> {
  try {
    const redis = getRedisConnection();
    await redis.setex(key, ttl, JSON.stringify(data));
  } catch {
    // cache write failure is non-fatal
  }
}

export async function deleteCached(key: string): Promise<void> {
  try {
    const redis = getRedisConnection();
    await redis.del(key);
  } catch {
    // cache delete failure is non-fatal
  }
}

export function buildCacheKey(
  ...parts: (string | Record<string, string | undefined>)[]
): string {
  const segments: string[] = [];
  for (const part of parts) {
    if (typeof part === "string") {
      segments.push(part);
    } else {
      const sorted = Object.entries(part)
        .filter(([, v]) => v !== undefined)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => `${k}=${v}`)
        .join("&");
      if (sorted) segments.push(sorted);
    }
  }
  return segments.join(":");
}
