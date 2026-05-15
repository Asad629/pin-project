import { getRedisConnection } from "@/lib/redis";
import { Queue } from "bullmq";

export interface ExternalEmailJob {
  to: string;
  subject: string;
  html: string;
}

let externalEmailQueue: Queue<ExternalEmailJob> | null = null;

const defaultJobOptions = {
  attempts: 3,
  backoff: { type: "exponential" as const, delay: 5000 },
  removeOnComplete: { count: 200, age: 24 * 3600 },
  removeOnFail: { count: 200, age: 7 * 24 * 3600 },
};

export function getExternalEmailQueue(): Queue<ExternalEmailJob> {
  if (!externalEmailQueue) {
    externalEmailQueue = new Queue<ExternalEmailJob>("external-emails", {
      connection: getRedisConnection(),
      prefix: "{bullmq}",
      defaultJobOptions,
    });
  }

  return externalEmailQueue;
}

export async function enqueueExternalEmail(
  jobName: string,
  data: ExternalEmailJob,
): Promise<string> {
  const job = await getExternalEmailQueue().add(jobName, data);
  return job.id!;
}

export async function closeExternalEmailQueue(): Promise<void> {
  if (externalEmailQueue) {
    await externalEmailQueue.close();
    externalEmailQueue = null;
  }
}
