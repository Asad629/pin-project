import { getRedisConnection } from "@/lib/redis";
import { log } from "@/middleware/logger";
import { Queue } from "bullmq";
import type { ScheduledJobName } from "./types";

interface SchedulerConfig {
  name: ScheduledJobName;
  pattern: string;
  description: string;
}

const SCHEDULER_CONFIGS: SchedulerConfig[] = [
  {
    name: "location-sync",
    pattern: "0 * * * *",
    description: "hourly at minute 0",
  },
  {
    name: "recurring-pins",
    pattern: "*/15 * * * *",
    description: "every 15 minutes",
  },
  { name: "overdue-check", pattern: "0 9 * * *", description: "daily at 9 AM" },
  {
    name: "notification-cleanup",
    pattern: "0 3 * * *",
    description: "daily at 3 AM",
  },
  {
    name: "daily-summary",
    pattern: "0 0 * * *",
    description: "daily at 12:00 AM",
  },
  {
    name: "daily-summary-email",
    pattern: "0 8 * * *",
    description: "daily at 8:00 AM",
  },
];

let cronQueue: Queue | null = null;

export function getCronQueue(): Queue {
  if (!cronQueue) {
    cronQueue = new Queue("cron", {
      connection: getRedisConnection(),
      prefix: "{bullmq}",
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 5000,
        },
        removeOnComplete: {
          count: 100,
          age: 24 * 3600,
        },
        removeOnFail: {
          count: 500,
          age: 7 * 24 * 3600,
        },
      },
    });
  }
  return cronQueue;
}

export async function setupJobSchedulers(): Promise<void> {
  const queue = getCronQueue();

  log.info("Setting up job schedulers");

  for (const config of SCHEDULER_CONFIGS) {
    await queue.upsertJobScheduler(
      `${config.name}-scheduler`,
      { pattern: config.pattern, tz: "America/New_York" },
      { name: config.name, data: {} },
    );
    log.info(
      { jobName: config.name, schedule: config.description },
      "Registered job scheduler",
    );
  }

  log.info("All job schedulers registered");
}

export async function closeCronQueue(): Promise<void> {
  if (cronQueue) {
    await cronQueue.close();
    cronQueue = null;
    log.info("Cron queue closed");
  }
}
