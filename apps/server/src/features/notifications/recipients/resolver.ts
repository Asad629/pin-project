import { getTenant } from "@/lib/tenantContext";
import type { PinForNotifications } from "@/utils/commonIncludes";
import { dndUserSelect, isUserInDnd } from "@/utils/dnd";
import prisma from "@pin/database";
import { NotificationType } from "@pin/database/generated/client";
import type {
  IncidentNotificationData,
  NotificationData,
  NotificationRecipientJob,
} from "../types";
import { RECIPIENT_CONFIG } from "./config";

async function fetchRecipientsWithTokens(
  recipientIds: Set<string>,
): Promise<NotificationRecipientJob[]> {
  if (recipientIds.size === 0) return [];

  const tokens = await prisma.pushToken.findMany({
    where: {
      userId: { in: Array.from(recipientIds) },
    },
    select: {
      userId: true,
      token: true,
      user: { select: dndUserSelect },
    },
  });

  const tenant = getTenant();
  const timezone = tenant.timezone;
  const tokensByUser = new Map<string, string[]>();
  for (const { userId, token, user } of tokens) {
    if (isUserInDnd(user, timezone)) continue;
    if (!tokensByUser.has(userId)) tokensByUser.set(userId, []);
    tokensByUser.get(userId)!.push(token);
  }

  return Array.from(recipientIds).map((userId) => ({
    userId,
    pushTokens: tokensByUser.get(userId) || [],
    notificationId: "",
  }));
}

export async function resolveRecipients(
  type: NotificationType,
  data: NotificationData,
  pin: PinForNotifications,
): Promise<NotificationRecipientJob[]> {
  const recipientIds = new Set<string>();

  for (const recipientType of RECIPIENT_CONFIG[type]) {
    switch (recipientType) {
      case "assignee":
        if (pin.assigneeId) {
          recipientIds.add(pin.assigneeId);
        }
        break;

      case "team":
      case "team_if_no_assignee": {
        if (recipientType === "team_if_no_assignee" && pin.assigneeId) {
          break;
        }
        if (!pin.department) {
          break;
        }
        const department = await prisma.department.findFirst({
          where: { id: pin.department.id },
          include: {
            users: {
              where: {
                role: { notifyDepartmentPins: true },
                deletedAt: null,
              },
              select: { id: true },
            },
          },
        });
        department?.users.forEach((u) => recipientIds.add(u.id));
        break;
      }

      case "incidents.read": {
        const incidentUsers = await prisma.user.findMany({
          where: {
            deletedAt: null,
            role: {
              permissions: {
                array_contains: ["incidents.read"],
              },
            },
          },
          select: { id: true },
        });
        incidentUsers.forEach((u: { id: string }) => recipientIds.add(u.id));
        break;
      }

      case "followers":
        pin.followers?.forEach((f) => recipientIds.add(f.id));
        break;

      case "reporter":
        if (pin.reportedBy) recipientIds.add(pin.reportedBy.id);
        break;

      case "specific":
        data.recipientIds?.forEach((id) => recipientIds.add(id));
        break;
    }
  }

  data.excludeIds?.forEach((id) => recipientIds.delete(id));

  return fetchRecipientsWithTokens(recipientIds);
}

interface IncidentForRecipients {
  followers: { id: string }[];
}

export async function resolveIncidentRecipients(
  type: NotificationType,
  data: IncidentNotificationData,
  incident: IncidentForRecipients,
): Promise<NotificationRecipientJob[]> {
  const recipientIds = new Set<string>();

  for (const recipientType of RECIPIENT_CONFIG[type]) {
    switch (recipientType) {
      case "incidents.read": {
        const incidentUsers = await prisma.user.findMany({
          where: {
            deletedAt: null,
            role: {
              permissions: {
                array_contains: ["incidents.read"],
              },
            },
          },
          select: { id: true },
        });
        incidentUsers.forEach((u: { id: string }) => recipientIds.add(u.id));
        break;
      }

      case "followers":
        incident.followers.forEach((f) => recipientIds.add(f.id));
        break;

      case "specific":
        data.recipientIds?.forEach((id) => recipientIds.add(id));
        break;
    }
  }

  data.excludeIds?.forEach((id) => recipientIds.delete(id));

  return fetchRecipientsWithTokens(recipientIds);
}
