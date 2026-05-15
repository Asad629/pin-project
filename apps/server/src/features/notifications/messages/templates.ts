import type { PinForNotifications } from "@/utils/commonIncludes";
import { getFullName } from "@/utils/name";
import { NotificationType } from "@pin/database/generated/client";
import type { NotificationData } from "../types";
import { formatFrequency, formatStatus } from "../utils";

export function getBodyForType(
  type: NotificationType,
  pin: PinForNotifications,
  data: NotificationData,
  actor?: string,
): string {
  const isRecurring = !!pin.recurrenceId;

  switch (type) {
    case NotificationType.PIN_ASSIGNED_TO_INDIVIDUAL: {
      if (isRecurring && pin.recurrence?.frequency) {
        const freq = formatFrequency(pin.recurrence.frequency);
        return `A ${freq} recurring pin assigned to you is now active`;
      }
      return actor
        ? `${actor} assigned a new pin to you`
        : "A new pin has been assigned to you";
    }

    case NotificationType.PIN_ASSIGNED_TO_DEPARTMENT: {
      if (isRecurring && pin.recurrence?.frequency) {
        const freq = formatFrequency(pin.recurrence.frequency);
        return `A ${freq} recurring pin assigned to ${pin.department?.name} is now active`;
      }
      return actor
        ? `${actor} assigned a new pin to ${pin.department?.name}`
        : `A new pin has been assigned to ${pin.department?.name}`;
    }

    case NotificationType.PIN_UNASSIGNED:
      return actor
        ? `${actor} unassigned you from this pin`
        : "You have been unassigned from this pin";

    case NotificationType.PIN_REASSIGNED_TO_INDIVIDUAL:
      return actor
        ? `${actor} reassigned this pin to you`
        : "This pin has been reassigned to you";

    case NotificationType.PIN_REASSIGNED_TO_DEPARTMENT:
      return actor
        ? `${actor} reassigned this pin to ${pin.department?.name}`
        : `This pin has been reassigned to ${pin.department?.name}`;

    case NotificationType.PIN_REASSIGNED_FOR_FOLLOWERS: {
      const target =
        (pin.assignee ? getFullName(pin.assignee) : null) ||
        pin.department?.name;
      return actor
        ? `${actor} reassigned this pin to ${target}`
        : `This pin has been reassigned to ${target}`;
    }

    case NotificationType.PIN_RESOLVED:
      return actor
        ? `✔️ ${actor} resolved this pin`
        : "✔️ This pin has been marked as complete";

    case NotificationType.PIN_STATUS_CHANGED: {
      if (actor && data.oldStatus && data.newStatus) {
        if (data.oldStatus === "COMPLETE" && data.newStatus === "TODO") {
          return `${actor} reopened this pin`;
        }
        return `${actor} changed status from ${formatStatus(
          data.oldStatus,
        )} to ${formatStatus(data.newStatus)}`;
      }
      return actor ? `${actor} updated the status` : "Status has been updated";
    }

    case NotificationType.PIN_OVERDUE:
      return "This pin is now overdue and requires attention";

    case NotificationType.FOLLOWER_ADDED:
      return actor
        ? `${actor} added you as a follower`
        : "You have been added as a follower";

    case NotificationType.PIN_CREATED_AT_FOLLOWED_LOCATION:
      return "New pin at a location you follow";

    case NotificationType.RECURRING_PIN_CREATED:
      return `A ${formatFrequency(
        data.frequency || "",
      )} recurring pin you created is now active`;

    case NotificationType.INCIDENT_CREATED:
      return actor
        ? `${actor} reported a new incident`
        : "A new incident has been reported";

    case NotificationType.INCIDENT_STATUS_CHANGED: {
      const statusMessages: Record<string, string> = {
        DISPATCHED: "Officer dispatched to incident",
        ON_SCENE: "Officer on scene",
        CLEARED: "Incident cleared",
        OPEN: "Incident reopened",
      };
      if (data.newStatus && statusMessages[data.newStatus]) {
        return statusMessages[data.newStatus];
      }
      return "Incident status updated";
    }

    case NotificationType.INCIDENT_CLEARED:
      return "Incident cleared";

    case NotificationType.INCIDENT_CLOSED:
      return "Incident closed";

    case NotificationType.INCIDENT_REPORT_ADDED:
      return actor ? `${actor} added a report` : "A report has been added";

    case NotificationType.INCIDENT_ASSIGNED:
      return actor
        ? `${actor} assigned this incident to you`
        : "An incident has been assigned to you";

    case NotificationType.INCIDENT_UNASSIGNED:
      return actor
        ? `${actor} unassigned you from this incident`
        : "You have been unassigned from this incident";
  }
}
