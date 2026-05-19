import { getRedisConnection } from "@/lib/redis/connection";
import type { Request } from "express";
import rateLimit from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";

function getClientIp(req: Request): string {
  return (
    (req.headers["cf-connecting-ip"] as string) ||
    (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ||
    req.ip ||
    "unknown"
  );
}

function createRedisStore(prefix: string) {
  return new RedisStore({
    sendCommand: (...args: string[]) =>
      getRedisConnection().call(args[0], ...args.slice(1)) as never,
    prefix: `ratelimit:${prefix}:`,
  });
}

export const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  store: createRedisStore("login"),
  keyGenerator: (req) => req.body?.email?.toLowerCase() || getClientIp(req),
  message: {
    statusCode: 429,
    error: "Too Many Requests",
    message: "Too many login attempts, please try again in 1 minute",
  },
});

export const otpLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 3,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  store: createRedisStore("otp"),
  keyGenerator: (req) => {
    const email = req.body?.email?.toLowerCase();
    const ip = getClientIp(req);
    return email ? `${email}:${ip}` : ip;
  },
  message: {
    statusCode: 429,
    error: "Too Many Requests",
    message: "Too many OTP requests, please try again in 1 minute",
  },
});

export const passwordResetLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  store: createRedisStore("password-reset"),
  keyGenerator: (req) => req.body?.email?.toLowerCase() || getClientIp(req),
  message: {
    statusCode: 429,
    error: "Too Many Requests",
    message: "Too many password reset attempts, please try again later",
  },
});

export const authenticatedRouteLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 300,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  store: createRedisStore("authenticated"),
  keyGenerator: (req) => getClientIp(req),
  message: {
    statusCode: 429,
    error: "Too Many Requests",
    message: "Too many requests, please try again shortly",
  },
});

export const analyticsLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  store: createRedisStore("analytics"),
  keyGenerator: (req) => {
    const userId = (req as Request & { user?: { id?: string } }).user?.id;
    return userId ? `user:${userId}` : getClientIp(req);
  },
  message: {
    statusCode: 429,
    error: "Too Many Requests",
    message: "Too many analytics requests, please try again shortly",
  },
});

export const platformLoginLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  store: createRedisStore("platform-login"),
  keyGenerator: (req) => req.body?.email?.toLowerCase() || getClientIp(req),
  message: {
    statusCode: 429,
    error: "Too Many Requests",
    message: "Too many login attempts, please try again in 1 minute",
  },
});
