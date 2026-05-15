import { NotificationType } from "@pin/database/generated/client";

type RecipientType =
  | "assignee"
  | "followers"
  | "reporter"
  | "specific"
  | "team"
  | "team_if_no_assignee"
  | "incidents.read";

export const RECIPIENT_CONFIG: Record<NotificationType, RecipientType[]> = {
  [NotificationType.PIN_ASSIGNED_TO_INDIVIDUAL]: ["assignee"],
  [NotificationType.PIN_ASSIGNED_TO_DEPARTMENT]: ["team"],
  [NotificationType.PIN_REASSIGNED_TO_INDIVIDUAL]: ["assignee"],
  [NotificationType.PIN_REASSIGNED_TO_DEPARTMENT]: ["team"],
  [NotificationType.PIN_REASSIGNED_FOR_FOLLOWERS]: ["followers"],
  [NotificationType.PIN_UNASSIGNED]: ["specific"],
  [NotificationType.PIN_RESOLVED]: [
    "assignee",
    "followers",
    "reporter",
    "team_if_no_assignee",
  ],
  [NotificationType.PIN_STATUS_CHANGED]: [
    "assignee",
    "followers",
    "team_if_no_assignee",
  ],
  [NotificationType.PIN_OVERDUE]: ["assignee", "team_if_no_assignee"],
  [NotificationType.FOLLOWER_ADDED]: ["specific"],
  [NotificationType.PIN_CREATED_AT_FOLLOWED_LOCATION]: ["specific"],
  [NotificationType.RECURRING_PIN_CREATED]: [],
  [NotificationType.INCIDENT_CREATED]: ["incidents.read", "followers"],
  [NotificationType.INCIDENT_STATUS_CHANGED]: ["incidents.read", "followers"],
  [NotificationType.INCIDENT_CLEARED]: ["incidents.read", "followers"],
  [NotificationType.INCIDENT_CLOSED]: ["incidents.read", "followers"],
  [NotificationType.INCIDENT_REPORT_ADDED]: ["incidents.read", "followers"],
  [NotificationType.INCIDENT_ASSIGNED]: ["specific"],
  [NotificationType.INCIDENT_UNASSIGNED]: ["specific"],
};
