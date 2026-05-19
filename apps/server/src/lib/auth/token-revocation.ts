import {
  ACCESS_TOKEN_EXPIRY_SECONDS,
  hashToken,
} from "@/features/auth/auth.helpers";
import { log } from "@/middleware/logger";
import { getRedisConnection } from "@/lib/redis/connection";
import jwt from "jsonwebtoken";

const JTI_BLACKLIST_PREFIX = "auth:jti:bl:";
const SESSION_ACCESS_JTI_PREFIX = "auth:session:access-jti:";

function blacklistKey(jti: string): string {
  return `${JTI_BLACKLIST_PREFIX}${jti}`;
}

function sessionKey(refreshToken: string): string {
  return `${SESSION_ACCESS_JTI_PREFIX}${hashToken(refreshToken)}`;
}

export async function bindRefreshTokenToAccessJti(
  refreshToken: string,
  accessJti: string,
  ttlSeconds: number,
): Promise<void> {
  try {
    const redis = getRedisConnection();
    await redis.setex(sessionKey(refreshToken), ttlSeconds, accessJti);
  } catch (err) {
    log.error({ err }, "Failed to bind refresh token to access jti");
  }
}

export async function revokeAccessJti(
  jti: string,
  ttlSeconds = ACCESS_TOKEN_EXPIRY_SECONDS,
): Promise<void> {
  try {
    const redis = getRedisConnection();
    await redis.setex(blacklistKey(jti), Math.max(1, ttlSeconds), "1");
  } catch (err) {
    log.error({ err, jti }, "Failed to revoke access token jti");
  }
}

export async function revokeAccessTokenByRawToken(
  accessToken: string,
): Promise<void> {
  const decoded = jwt.decode(accessToken);
  if (!decoded || typeof decoded === "string" || !decoded.jti) {
    return;
  }

  const ttl =
    typeof decoded.exp === "number"
      ? Math.max(1, decoded.exp - Math.floor(Date.now() / 1000))
      : ACCESS_TOKEN_EXPIRY_SECONDS;

  await revokeAccessJti(decoded.jti, ttl);
}

export async function revokeAccessJtiForRefreshToken(
  refreshToken: string,
  accessToken?: string,
): Promise<void> {
  try {
    const redis = getRedisConnection();
    const boundJti = await redis.get(sessionKey(refreshToken));

    if (boundJti) {
      await revokeAccessJti(boundJti);
      await redis.del(sessionKey(refreshToken));
    }
  } catch (err) {
    log.error({ err }, "Failed to revoke access jti for refresh token");
  }

  if (accessToken) {
    await revokeAccessTokenByRawToken(accessToken);
  }
}

export async function isAccessTokenRevoked(jti: string): Promise<boolean> {
  try {
    const redis = getRedisConnection();
    const value = await redis.get(blacklistKey(jti));
    return value === "1";
  } catch (err) {
    log.error({ err, jti }, "Failed to check access token revocation");
    return false;
  }
}
