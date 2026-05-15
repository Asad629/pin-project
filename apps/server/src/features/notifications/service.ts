import { getTenant, getTenantId } from "@/lib/tenantContext";
import { log } from "@/middleware/logger";
import type { PinForNotifications } from "@/utils/commonIncludes";
import {
  pinForNotifications,
  tenantConfigInclude,
} from "@/utils/commonIncludes";
import { dndUserSelect, isUserInDnd } from "@/utils/dnd";
import { formatLocationWithLevel } from "@/utils/levels";
import Boom from "@hapi/boom";
import prisma from "@pin/database";
import type { Prisma } from "@pin/database/generated/client";
import { NotificationType } from "@pin/database/generated/client";
import { generateIncidentMessage, generateMessage } from "./messages";
import { enqueueGroupedNotification, enqueueNotification } from "./queue";
import { resolveIncidentRecipients, resolveRecipients } from "./recipients";
import type {
  GroupedNotificationJobData,
  IncidentNotificationData,
  NotificationData,
  NotificationMessageJob,
  NotificationRecipientJob,
} from "./types";

const BATCH_SIZE = 10;

async function processInBatches<T, R>(
  items: T[],
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = [];
  for (let i = 0; i < items.length; i += BATCH_SIZE) {
    const batch = items.slice(i, i + BATCH_SIZE);
    results.push(...(await Promise.all(batch.map(fn))));
  }
  return results;
}

export type { NotificationData };

async function fetchPin(pinId: string): Promise<PinForNotifications | null> {
  return prisma.pin.findFirst({
    where: { id: pinId, deletedAt: null },
    include: pinForNotifications,
  });
}

async function fetchFormattedLocation(
  pin: PinForNotifications,
): Promise<string> {
  const tenant = await prisma.tenant.findFirstOrThrow({
    where: { id: getTenantId() },
    include: tenantConfigInclude,
  });
  return formatLocationWithLevel(
    pin.location?.name,
    pin.levelId,
    tenant.levels,
  );
}

async function persistNotifications(
  type: NotificationType,
  message: NotificationMessageJob,
  recipients: NotificationRecipientJob[],
  data: NotificationData,
): Promise<Array<{ id: string; recipientId: string }>> {
  if (recipients.length === 0) return [];

  const tenantId = getTenantId();
  return prisma.notification.createManyAndReturn({
    data: recipients.map((r) => ({
      type,
      title: message.title,
      body: message.body,
      data: message.data as Prisma.InputJsonValue,
      recipientId: r.userId,
      actionByUserId: data.actionByUser?.id,
      isSystemAction: !data.actionByUser,
      pinId: data.pinId || null,
      incidentId: data.incidentId || null,
      noteId: data.noteId || null,
      tenantId,
    })),
    select: { id: true, recipientId: true },
  });
}

async function queueForDelivery(
  tenantId: string,
  type: NotificationType,
  message: NotificationMessageJob,
  recipients: NotificationRecipientJob[],
  createdNotifications: Array<{ id: string; recipientId: string }>,
): Promise<void> {
  const withTokens = recipients.filter((r) => r.pushTokens.length > 0);
  if (withTokens.length === 0) return;

  const notifIdMap = new Map(
    createdNotifications.map((n) => [n.recipientId, n.id]),
  );

  try {
    await enqueueNotification({
      tenantId,
      type,
      recipients: withTokens.map((r) => ({
        userId: r.userId,
        pushTokens: r.pushTokens,
        notificationId: notifIdMap.get(r.userId) || "",
      })),
      message: {
        title: message.title,
        subtitle: message.subtitle,
        body: message.body,
        data: message.data,
      },
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    log.error({ err: error }, "Failed to queue notification");
    throw error;
  }
}

export async function send(
  type: NotificationType,
  data: NotificationData,
): Promise<void> {
  try {
    const tenant = getTenant();
    const pin = await fetchPin(data.pinId);
    if (!pin) throw Boom.notFound("Pin not found");

    const [recipients, location] = await Promise.all([
      resolveRecipients(type, data, pin),
      fetchFormattedLocation(pin),
    ]);

    const message = generateMessage(pin, type, data, location);
    const created = await persistNotifications(type, message, recipients, data);
    await queueForDelivery(tenant.id, type, message, recipients, created);
  } catch (error) {
    log.error({ err: error }, "NotificationService error");
    throw error;
  }
}

export async function sendIncidentNotification(
  type: NotificationType,
  data: IncidentNotificationData,
): Promise<void> {
  try {
    const tenant = getTenant();
    const incident = await prisma.incident.findFirst({
      where: { id: data.incidentId, deletedAt: null },
      include: {
        location: { select: { name: true } },
        followers: { select: { id: true } },
      },
    });
    if (!incident) return;

    const recipients = await resolveIncidentRecipients(type, data, incident);
    if (recipients.length === 0) return;

    const { message, notifData } = generateIncidentMessage(
      incident,
      type,
      data,
    );
    const created = await persistNotifications(
      type,
      message,
      recipients,
      notifData,
    );
    await queueForDelivery(tenant.id, type, message, recipients, created);
  } catch (error) {
    log.error({ err: error }, "sendIncidentNotification error");
  }
}

export async function sendGroupedOverdueNotification(
  userPinMap: Map<string, string[]>,
): Promise<number> {
  if (userPinMap.size === 0) return 0;

  const tenant = getTenant();
  const userIds = Array.from(userPinMap.keys());

  const tokens = await prisma.pushToken.findMany({
    where: {
      userId: { in: userIds },
    },
    select: {
      userId: true,
      token: true,
      user: { select: dndUserSelect },
    },
  });

  const tz = tenant.timezone;
  const tokensByUser = new Map<string, string[]>();
  for (const { userId, token, user } of tokens) {
    if (isUserInDnd(user, tz)) continue;
    if (!tokensByUser.has(userId)) tokensByUser.set(userId, []);
    tokensByUser.get(userId)!.push(token);
  }

  let usersNotified = 0;

  for (const [userId, pinIds] of userPinMap) {
    const count = pinIds.length;
    const body =
      count === 1
        ? "1 pin is now overdue and requires your attention"
        : `${count} pins are now overdue and require your attention`;

    const message: NotificationMessageJob = {
      title: "Overdue Pins",
      body,
      data: {
        grouped: true,
        overdueCount: count,
        navigateTo: "due-soon-list",
      },
    };

    try {
      const [created] = await prisma.notification.createManyAndReturn({
        data: [
          {
            type: NotificationType.PIN_OVERDUE,
            title: message.title,
            body: message.body,
            data: message.data as Prisma.InputJsonValue,
            recipientId: userId,
            isSystemAction: true,
            pinId: null,
            tenantId: getTenantId(),
          },
        ],
        select: { id: true, recipientId: true },
      });

      const pushTokens = tokensByUser.get(userId) || [];
      if (pushTokens.length > 0) {
        await enqueueNotification({
          tenantId: tenant.id,
          type: NotificationType.PIN_OVERDUE,
          recipients: [
            {
              userId,
              pushTokens,
              notificationId: created.id,
            },
          ],
          message: {
            title: message.title,
            body: message.body,
            data: message.data,
          },
          createdAt: new Date().toISOString(),
        });
      }

      usersNotified++;
    } catch (error) {
      log.error(
        { err: error, userId },
        "Failed to send grouped overdue notification",
      );
    }
  }

  return usersNotified;
}

interface ResolvedNotification {
  type: NotificationType;
  data: NotificationData;
  scheduledTime: string;
  pin: PinForNotifications;
  recipients: NotificationRecipientJob[];
  message: NotificationMessageJob;
}

async function resolveNotification(notification: {
  type: NotificationType;
  data: NotificationData;
  scheduledTime: string;
}): Promise<ResolvedNotification | null> {
  const pin = await fetchPin(notification.data.pinId);
  if (!pin) return null;

  const [recipients, location] = await Promise.all([
    resolveRecipients(notification.type, notification.data, pin),
    fetchFormattedLocation(pin),
  ]);

  return {
    ...notification,
    pin,
    recipients,
    message: generateMessage(
      pin,
      notification.type,
      notification.data,
      location,
    ),
  };
}

interface RecipientGroup {
  recipient: NotificationRecipientJob;
  scheduledTime: string;
  notifications: ResolvedNotification[];
}

function groupByRecipientAndTime(
  notifications: ResolvedNotification[],
): Map<string, RecipientGroup> {
  const groups = new Map<string, RecipientGroup>();

  for (const notification of notifications) {
    for (const recipient of notification.recipients) {
      if (recipient.pushTokens.length === 0) continue;

      const key = `${recipient.userId}:${notification.scheduledTime}`;
      if (!groups.has(key)) {
        groups.set(key, {
          recipient,
          scheduledTime: notification.scheduledTime,
          notifications: [],
        });
      }
      groups.get(key)!.notifications.push(notification);
    }
  }

  return groups;
}

function buildJobGroups(
  groups: Map<string, RecipientGroup>,
  notificationIdLookup: Map<string, string>,
): GroupedNotificationJobData["groups"] {
  return Array.from(groups.values()).map((group) => ({
    recipientId: group.recipient.userId,
    pushTokens: group.recipient.pushTokens,
    scheduledTime: group.scheduledTime,
    notifications: group.notifications.map((n) => ({
      message: n.message,
      notificationId:
        notificationIdLookup.get(`${group.recipient.userId}:${n.data.pinId}`) ||
        "",
      pinId: n.data.pinId,
    })),
  }));
}

export async function sendGroupedRecurringNotifications(
  notifications: Array<{
    type: NotificationType;
    data: NotificationData;
    scheduledTime: string;
  }>,
): Promise<void> {
  if (notifications.length === 0) return;

  const tenant = getTenant();

  try {
    const resolved = await processInBatches(notifications, resolveNotification);
    const valid = resolved.filter((r): r is ResolvedNotification => r !== null);
    if (valid.length === 0) return;

    const persistResults = await processInBatches(valid, (n) =>
      persistNotifications(n.type, n.message, n.recipients, n.data).then(
        (rows) => rows.map((row) => ({ ...row, pinId: n.data.pinId })),
      ),
    );

    const notificationIdLookup = new Map<string, string>();
    for (const row of persistResults.flat()) {
      notificationIdLookup.set(`${row.recipientId}:${row.pinId}`, row.id);
    }

    const groups = groupByRecipientAndTime(valid);
    const jobGroups = buildJobGroups(groups, notificationIdLookup);
    if (jobGroups.length === 0) return;

    await enqueueGroupedNotification({
      tenantId: tenant.id,
      groups: jobGroups,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    log.error({ err: error }, "Error in sendGroupedRecurringNotifications");
    throw error;
  }
}

export async function getUnreadCount(userId: string): Promise<number> {
  return prisma.notification.count({
    where: { recipientId: userId, isRead: false },
  });
}

export async function getNotifications(
  userId: string,
  options: {
    limit?: number;
    offset?: number;
    unreadOnly?: boolean;
    pinId?: string;
  } = {},
) {
  const { limit = 50, offset = 0, unreadOnly = false, pinId } = options;
  const where = {
    recipientId: userId,
    ...(unreadOnly && { isRead: false }),
    ...(pinId && { pinId }),
  };

  const [notifications, totalCount, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where,
      include: {
        pin: { include: { location: true } },
        incident: { include: { location: true } },
        actionByUser: {
          include: { departments: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    }),
    prisma.notification.count({ where }),
    prisma.notification.count({
      where: { recipientId: userId, isRead: false },
    }),
  ]);

  return { notifications, totalCount, unreadCount };
}

export async function markAsRead(
  notificationId: string,
  userId: string,
): Promise<boolean> {
  const result = await prisma.notification.updateMany({
    where: { id: notificationId, recipientId: userId },
    data: { isRead: true, readAt: new Date() },
  });
  return result.count > 0;
}

export async function markAsUnread(
  notificationId: string,
  userId: string,
): Promise<boolean> {
  const result = await prisma.notification.updateMany({
    where: { id: notificationId, recipientId: userId },
    data: { isRead: false, readAt: null },
  });
  return result.count > 0;
}

export async function markAllAsRead(userId: string): Promise<number> {
  const result = await prisma.notification.updateMany({
    where: { recipientId: userId, isRead: false },
    data: { isRead: true, readAt: new Date() },
  });
  return result.count;
}

export async function deleteNotification(
  notificationId: string,
  userId: string,
): Promise<boolean> {
  const result = await prisma.notification.deleteMany({
    where: { id: notificationId, recipientId: userId },
  });
  return result.count > 0;
}

export async function clearAllNotifications(userId: string): Promise<number> {
  const result = await prisma.notification.deleteMany({
    where: { recipientId: userId },
  });
  return result.count;
}
