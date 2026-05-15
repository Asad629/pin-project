import { getRedisConnection } from "@/lib/redis";
import { log } from "@/middleware/logger";
import * as Sentry from "@sentry/node";
import { Job, Worker } from "bullmq";
import { dispatchTenantJobs } from "./jobsQueue";
import type { ScheduledJobName, ScheduledJobResult } from "./types";

const MONITOR_SCHEDULES: Record<ScheduledJobName, string> = {
  "location-sync": "0 * * * *",
  "recurring-pins": "*/15 * * * *",
  "overdue-check": "0 9 * * *",
  "notification-cleanup": "0 3 * * *",
  "daily-summary": "0 0 * * *",
  "daily-summary-email": "0 8 * * *",
  "eol-reminder": "0 7 * * *",
};

let cronWorker: Worker | null = null;

async function processJob(job: Job): Promise<ScheduledJobResult> {
  const startTime = Date.now();
  const jobName = job.name as ScheduledJobName;
  log.info({ jobName, jobId: job.id }, "Cron job starting");

  try {
    const count = await dispatchTenantJobs(jobName);

    return {
      success: true,
      message: `Dispatched ${count} tenant jobs for ${jobName}`,
    };
  } finally {
    const duration = Date.now() - startTime;
    log.info({ jobName, duration }, "Cron job completed");
  }
}

async function processJobWithMonitor(job: Job): Promise<ScheduledJobResult> {
  const jobName = job.name as ScheduledJobName;
  const schedule = MONITOR_SCHEDULES[jobName];

  if (!schedule) {
    return processJob(job);
  }

  return Sentry.withMonitor(jobName, () => processJob(job), {
    schedule: { type: "crontab", value: schedule },
    timezone: "America/New_York",
  });
}

export function startCronWorker(): void {
  cronWorker = new Worker("cron", processJobWithMonitor, {
    connection: getRedisConnection(),
    prefix: "{bullmq}",
    concurrency: 1,
    lockDuration: 120000,
    stalledInterval: 30000,
    maxStalledCount: 2,
  });

  cronWorker.on("failed", (job, err) => {
    log.error({ jobName: job?.name, err }, "Cron job failed");
  });

  cronWorker.on("stalled", (jobId) => {
    log.warn({ jobId }, "Cron job stalled");
  });

  cronWorker.on("error", (err) => {
    log.error({ err }, "Cron worker error");
  });

  log.info("Cron worker started");
}

export async function stopCronWorker(): Promise<void> {
  if (cronWorker) {
    await cronWorker.close();
    cronWorker = null;
    log.info("Cron worker stopped");
  }
}
