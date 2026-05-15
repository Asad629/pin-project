import { getRedisConnection } from "@/lib/redis";
import { log } from "@/middleware/logger";
import { unscopedPrisma } from "@pin/database";
import { Queue } from "bullmq";
import type { ScheduledJobName, TenantJobData } from "./types";

let jobsQueue: Queue<TenantJobData> | null = null;

export function getJobsQueue(): Queue<TenantJobData> {
  if (!jobsQueue) {
    jobsQueue = new Queue<TenantJobData>("jobs", {
      connection: getRedisConnection(),
      prefix: "{bullmq}",
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 5000,
        },
        removeOnComplete: {
          count: 500,
          age: 24 * 3600,
        },
        removeOnFail: {
          count: 500,
          age: 7 * 24 * 3600,
        },
      },
    });
  }
  return jobsQueue;
}

export async function dispatchTenantJobs(
  jobName: ScheduledJobName,
): Promise<number> {
  const tenants = await unscopedPrisma.tenant.findMany({
    where: { active: true },
    select: { id: true },
  });

  if (tenants.length === 0) return 0;

  const queue = getJobsQueue();
  await queue.addBulk(
    tenants.map((t) => ({
      name: jobName,
      data: { jobName, tenantId: t.id },
    })),
  );

  log.info({ jobName, tenantCount: tenants.length }, "Dispatched tenant jobs");

  return tenants.length;
}

export async function closeJobsQueue(): Promise<void> {
  if (jobsQueue) {
    await jobsQueue.close();
    jobsQueue = null;
  }
}
