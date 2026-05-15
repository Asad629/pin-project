import { getRedisConnection } from "@/lib/redis";
import { Queue } from "bullmq";
import type { GroupedNotificationJobData, NotificationJobData } from "../types";

type NotificationQueueData = NotificationJobData | GroupedNotificationJobData;

let notificationQueue: Queue<NotificationQueueData> | null = null;

const defaultJobOptions = {
  attempts: 3,
  backoff: {
    type: "exponential" as const,
    delay: 2000,
  },
  removeOnComplete: {
    count: 1000,
    age: 24 * 3600,
  },
  removeOnFail: {
    count: 500,
    age: 7 * 24 * 3600,
  },
};

export function getNotificationQueue(): Queue<NotificationQueueData> {
  if (!notificationQueue) {
    notificationQueue = new Queue<NotificationQueueData>("notifications", {
      connection: getRedisConnection(),
      prefix: "{bullmq}",
      defaultJobOptions,
    });
  }
  return notificationQueue;
}

export async function enqueueNotification(
  jobData: NotificationJobData,
): Promise<string> {
  const queue = getNotificationQueue();
  const job = await queue.add(`notification-${jobData.type}`, jobData);
  return job.id!;
}

export async function enqueueGroupedNotification(
  jobData: GroupedNotificationJobData,
): Promise<string> {
  const queue = getNotificationQueue();
  const job = await queue.add("grouped-notification", jobData);
  return job.id!;
}

export async function closeNotificationQueue(): Promise<void> {
  if (notificationQueue) {
    await notificationQueue.close();
    notificationQueue = null;
  }
}
