import { getRedisConnection } from "@/lib/redis";
import { runWithTenant } from "@/lib/tenantContext";
import { log } from "@/middleware/logger";
import { unscopedPrisma } from "@pin/database";
import { Job, Worker } from "bullmq";
import { TENANT_JOB_HANDLERS } from "./registry";
import type { TenantJobData } from "./types";

let jobsWorker: Worker<TenantJobData> | null = null;

async function processJob(job: Job<TenantJobData>): Promise<unknown> {
  const { jobName, tenantId } = job.data;

  const handler = TENANT_JOB_HANDLERS[jobName];
  if (!handler) throw new Error(`Unknown job: ${jobName}`);

  const tenant = await unscopedPrisma.tenant.findUniqueOrThrow({
    where: { id: tenantId },
  });

  log.info(
    { jobName, tenantId, tenantName: tenant.name, jobId: job.id },
    "Job starting",
  );

  const startTime = Date.now();

  try {
    const result = await runWithTenant(tenant, handler);

    const duration = Date.now() - startTime;
    log.info({ jobName, tenantId, duration, jobId: job.id }, "Job completed");

    return result;
  } catch (error) {
    const duration = Date.now() - startTime;
    log.error(
      { jobName, tenantId, duration, jobId: job.id, err: error },
      "Job failed",
    );
    throw error;
  }
}

export function startJobsWorker(): void {
  jobsWorker = new Worker<TenantJobData>("jobs", processJob, {
    connection: getRedisConnection(),
    prefix: "{bullmq}",
    concurrency: 5,
    lockDuration: 300000,
    stalledInterval: 60000,
    maxStalledCount: 2,
  });

  jobsWorker.on("failed", (job, err) => {
    log.error(
      { jobName: job?.data?.jobName, tenantId: job?.data?.tenantId, err },
      "Job worker failed",
    );
  });

  jobsWorker.on("stalled", (jobId) => {
    log.warn({ jobId }, "Job stalled");
  });

  jobsWorker.on("error", (err) => {
    log.error({ err }, "Jobs worker error");
  });

  log.info("Jobs worker started (concurrency: 5)");
}

export async function stopJobsWorker(): Promise<void> {
  if (jobsWorker) {
    await jobsWorker.close();
    jobsWorker = null;
    log.info("Jobs worker stopped");
  }
}
