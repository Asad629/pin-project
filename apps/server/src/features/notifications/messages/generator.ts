import type { PinForNotifications } from "@/utils/commonIncludes";
import { getFullName } from "@/utils/name";
import { NotificationType } from "@pin/database/generated/client";
import type {
  IncidentNotificationData,
  NotificationData,
  NotificationMessageJob,
} from "../types";
import { addRecurringPrefix } from "../utils";
import { getBodyForType } from "./templates";

export function generateMessage(
  pin: PinForNotifications,
  type: NotificationType,
  data: NotificationData,
  formattedLocation: string,
): NotificationMessageJob {
  const isRecurring = !!pin.recurrenceId;
  const title = addRecurringPrefix(pin.title, isRecurring);
  const actor = data.actionByUser ? getFullName(data.actionByUser) : undefined;

  return {
    title:
      type === NotificationType.RECURRING_PIN_CREATED
        ? `[RECURRING] ${pin.title}`
        : title,
    subtitle: formattedLocation,
    body: getBodyForType(type, pin, data, actor),
    data: {
      id: pin.id,
      ...(data.noteId && { noteId: data.noteId }),
    },
  };
}

export function generateIncidentMessage(
  incident: { title: string; location?: { name: string } | null },
  type: NotificationType,
  data: IncidentNotificationData,
): { message: NotificationMessageJob; notifData: NotificationData } {
  const actor = data.actionByUser ? getFullName(data.actionByUser) : undefined;

  const notifData: NotificationData = {
    pinId: "",
    incidentId: data.incidentId,
    actionByUser: data.actionByUser,
    oldStatus: data.oldStatus,
    newStatus: data.newStatus,
  };

  return {
    message: {
      title: `[INCIDENT] ${incident.title}`,
      subtitle: incident.location?.name || "",
      body: getBodyForType(type, {} as PinForNotifications, notifData, actor),
      data: { incidentId: data.incidentId },
    },
    notifData,
  };
}
