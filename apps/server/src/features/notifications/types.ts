import type { NotificationType, User } from "@pin/database/generated/client";

export interface NotificationData {
  pinId: string;
  incidentId?: string;
  noteId?: string;
  recipientIds?: string[];
  excludeIds?: string[];
  actionByUser?: User | null;
  noteContent?: string;
  oldStatus?: string;
  newStatus?: string;
  frequency?: string;
  systemAction?: boolean;
}

export interface IncidentNotificationData {
  incidentId: string;
  recipientIds?: string[];
  excludeIds?: string[];
  actionByUser?: User;
  oldStatus?: string;
  newStatus?: string;
  systemAction?: boolean;
}

export interface NotificationRecipientJob {
  userId: string;
  pushTokens: string[];
  notificationId: string;
}

export interface NotificationMessageJob {
  title: string;
  subtitle?: string;
  body: string;
  data: Record<string, unknown>;
}

export interface NotificationJobData {
  tenantId: string;
  type: NotificationType;
  recipients: NotificationRecipientJob[];
  message: NotificationMessageJob;
  createdAt: string;
}

export interface GroupedNotificationJobData {
  tenantId: string;
  groups: Array<{
    recipientId: string;
    pushTokens: string[];
    scheduledTime: string;
    notifications: Array<{
      message: NotificationMessageJob;
      notificationId: string;
      pinId: string;
    }>;
  }>;
  createdAt: string;
}

export interface NotificationJobResult {
  sent: number;
  failed: number;
  errors?: string[];
}
