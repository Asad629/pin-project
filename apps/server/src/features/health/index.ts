import { getRedisConnection } from "@/lib/redis/connection";
import { unscopedPrisma } from "@pin/database";
import express from "express";

const router = express.Router();

router.get("/", async (_req, res) => {
  const checks: Record<string, string> = {};
  let healthy = true;

  try {
    await unscopedPrisma.$queryRawUnsafe("SELECT 1");
    checks.database = "ok";
  } catch {
    checks.database = "fail";
    healthy = false;
  }

  try {
    const redis = getRedisConnection();
    await redis.ping();
    checks.redis = "ok";
  } catch {
    checks.redis = "fail";
    healthy = false;
  }

  res
    .status(healthy ? 200 : 503)
    .json({ status: healthy ? "healthy" : "unhealthy", checks });
});

export default router;
