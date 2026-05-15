import { getRedisConnection } from "@/lib/redis";
import { log } from "@/middleware/logger";
import { unscopedPrisma } from "@pin/database";
import { Job, Worker } from "bullmq";
import { sendPushNotification } from "../sendPushNotification";
import type {
  GroupedNotificationJobData,
  NotificationJobData,
  NotificationJobResult,
  NotificationRecipientJob,
} from "../types";

let notificationWorker: Worker | null = null;

interface PushResult {
  sent: number;
  failed: number;
  errors: string[];
}

async function sendToTokens(
  tokens: string[],
  title: string,
  body: string,
  data: Record<string, unknown>,
  unreadCount: number,
  subtitle?: string,
): Promise<PushResult> {
  const results = await Promise.allSettled(
    tokens.map((token) =>
      sendPushNotification(token, title, body, data, unreadCount, subtitle),
    ),
  );

  const failures = results.filter((r) => r.status === "rejected");
  return {
    sent: results.length - failures.length,
    failed: failures.length,
    errors: failures.map((f) => String((f as { reason: unknown }).reason)),
  };
}

async function getUnreadCounts(
  userIds: string[],
  tenantId: string,
): Promise<Map<string, number>> {
  if (userIds.length === 0) return new Map();

  const counts = await unscopedPrisma.notification.groupBy({
    by: ["recipientId"],
    where: {
      recipientId: { in: userIds },
      tenantId,
      isRead: false,
    },
    _count: { _all: true },
  });

  const countMap = new Map<string, number>();
  for (const { recipientId, _count } of counts) {
    countMap.set(recipientId, _count._all);
  }

  for (const userId of userIds) {
    if (!countMap.has(userId)) {
      countMap.set(userId, 0);
    }
  }

  return countMap;
}

async function processNotification(
  job: Job<NotificationJobData>,
): Promise<NotificationJobResult> {
  const { recipients, message, type } = job.data;

  log.info(
    { jobId: job.id, type, recipientCount: recipients.length },
    "Processing notification",
  );

  const uniqueUserIds = [...new Set(recipients.map((r) => r.userId))];
  const unreadCounts = await getUnreadCounts(uniqueUserIds, job.data.tenantId);

  const pushResults = await Promise.all(
    recipients.map((recipient: NotificationRecipientJob) =>
      sendToTokens(
        recipient.pushTokens,
        message.title,
        message.body,
        { ...message.data, notificationId: recipient.notificationId },
        unreadCounts.get(recipient.userId) ?? 0,
        message.subtitle,
      ),
    ),
  );

  const result: NotificationJobResult = {
    sent: pushResults.reduce((sum, r) => sum + r.sent, 0),
    failed: pushResults.reduce((sum, r) => sum + r.failed, 0),
  };

  const allErrors = pushResults.flatMap((r) => r.errors);
  if (allErrors.length > 0) {
    result.errors = allErrors;
    log.error(
      { jobId: job.id, failed: result.failed },
      "Notification push sends failed",
    );
  }

  log.info(
    { jobId: job.id, sent: result.sent, failed: result.failed },
    "Notification completed",
  );
  return result;
}

async function processGroupedNotification(
  job: Job<GroupedNotificationJobData>,
): Promise<NotificationJobResult> {
  const { groups } = job.data;

  log.info(
    { jobId: job.id, groupCount: groups.length },
    "Processing grouped notification",
  );

  const uniqueRecipientIds = [...new Set(groups.map((g) => g.recipientId))];
  const unreadCounts = await getUnreadCounts(
    uniqueRecipientIds,
    job.data.tenantId,
  );

  const groupResults = await Promise.all(
    groups.map(async (group) => {
      const unreadCount = unreadCounts.get(group.recipientId) ?? 0;

      if (group.notifications.length >= 2) {
        const uniquePinCount = new Set(group.notifications.map((n) => n.pinId))
          .size;

        return sendToTokens(
          group.pushTokens,
          "You have multiple recurring pin notifications",
          `${uniquePinCount} recurring ${
            uniquePinCount === 1 ? "pin is" : "pins are"
          } now active.`,
          {
            grouped: true,
            navigateTo: "notifications",
          },
          unreadCount,
        );
      } else {
        const notif = group.notifications[0];

        return sendToTokens(
          group.pushTokens,
          notif.message.title,
          notif.message.body,
          { ...notif.message.data, notificationId: notif.notificationId },
          unreadCount,
          notif.message.subtitle,
        );
      }
    }),
  );

  let totalSent = 0;
  let totalFailed = 0;
  const allErrors: string[] = [];

  groupResults.forEach((groupResult) => {
    totalSent += groupResult.sent;
    totalFailed += groupResult.failed;
    allErrors.push(...groupResult.errors);
  });

  const result: NotificationJobResult = {
    sent: totalSent,
    failed: totalFailed,
  };

  if (allErrors.length > 0) {
    result.errors = allErrors;
  }

  log.info(
    { jobId: job.id, sent: totalSent, failed: totalFailed },
    "Grouped notification completed",
  );
  return result;
}

async function processNotificationJob(
  job: Job,
): Promise<NotificationJobResult> {
  if (job.name === "grouped-notification") {
    return processGroupedNotification(
      job as Job<GroupedNotificationJobData, NotificationJobResult>,
    );
  }
  return processNotification(
    job as Job<NotificationJobData, NotificationJobResult>,
  );
}

export function startNotificationWorker(): void {
  notificationWorker = new Worker("notifications", processNotificationJob, {
    connection: getRedisConnection(),
    prefix: "{bullmq}",
    concurrency: 10,
    lockDuration: 60000,
    stalledInterval: 15000,
    maxStalledCount: 2,
    limiter: {
      max: 100,
      duration: 1000,
    },
  });

  notificationWorker.on("failed", (job, err) => {
    log.error(
      { jobId: job?.id, jobName: job?.name, err },
      "Notification failed",
    );
  });

  notificationWorker.on("error", (err) => {
    log.error({ err }, "Notification worker error");
  });

  notificationWorker.on("stalled", (jobId) => {
    log.warn({ jobId }, "Notification stalled");
  });

  log.info("Notification worker started");
}

export async function stopNotificationWorker(): Promise<void> {
  if (notificationWorker) {
    await notificationWorker.close();
    notificationWorker = null;
    log.info("Notification worker stopped");
  }
}
