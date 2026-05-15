import { getRedisConnection } from "@/lib/redis";
import { log } from "@/middleware/logger";
import type { StreamUserData } from "./streamClient";

const CACHE_PREFIX = "stream-user";
const CACHE_TTL = 300;

function generateUserDataHash(userData: StreamUserData): string {
  return JSON.stringify({
    id: userData.id,
    name: userData.name,
    image: userData.image,
  });
}

export async function isUserCached(userData: StreamUserData): Promise<boolean> {
  try {
    const redis = getRedisConnection();
    const cacheKey = `${CACHE_PREFIX}:${userData.id}`;
    const cachedHash = await redis.get(cacheKey);

    if (!cachedHash) {
      return false;
    }

    const currentHash = generateUserDataHash(userData);
    return cachedHash === currentHash;
  } catch (error) {
    log.error({ err: error }, "StreamUserCache error checking cache");
    return false;
  }
}

export async function cacheUser(userData: StreamUserData): Promise<void> {
  try {
    const redis = getRedisConnection();
    const cacheKey = `${CACHE_PREFIX}:${userData.id}`;
    const dataHash = generateUserDataHash(userData);

    await redis.setex(cacheKey, CACHE_TTL, dataHash);
  } catch (error) {
    log.error({ err: error }, "StreamUserCache error setting cache");
  }
}

export async function invalidateUserCache(userId: string): Promise<void> {
  try {
    const redis = getRedisConnection();
    const cacheKey = `${CACHE_PREFIX}:${userId}`;
    await redis.del(cacheKey);
  } catch (error) {
    log.error({ err: error }, "StreamUserCache error invalidating cache");
  }
}
