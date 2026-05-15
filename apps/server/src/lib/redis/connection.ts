import { log } from "@/middleware/logger";
import { Redis } from "ioredis";

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";
const useTls = REDIS_URL.startsWith("rediss://");

let connection: Redis | null = null;

export function getRedisConnection(): Redis {
  if (!connection) {
    connection = new Redis(REDIS_URL, {
      maxRetriesPerRequest: null,
      ...(useTls && { tls: {} }),
    });

    connection.on("error", (err: Error) => {
      log.error({ err }, "Redis connection error");
    });

    connection.on("connect", () => {
      log.info("Connected to Redis");
    });
  }

  return connection;
}

export async function closeRedisConnection(): Promise<void> {
  if (connection) {
    await connection.quit();
    connection = null;
    log.info("Redis connection closed");
  }
}
