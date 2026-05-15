import type { Notification } from "@pin/contracts/entities";

interface NotificationSection {
  title: string;
  data: Notification[];
}

export function categorizeNotificationsByDate(
  notifications: Notification[],
): NotificationSection[] {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const lastWeek = new Date(today);
  lastWeek.setDate(lastWeek.getDate() - 7);
  const lastMonth = new Date(today);
  lastMonth.setMonth(lastMonth.getMonth() - 1);

  const sections: Record<string, Notification[]> = {
    today: [],
    yesterday: [],
    lastWeek: [],
    lastMonth: [],
    older: [],
  };

  for (const notification of notifications) {
    const notificationDate = new Date(notification.createdAt);
    const notificationDay = new Date(
      notificationDate.getFullYear(),
      notificationDate.getMonth(),
      notificationDate.getDate(),
    );

    if (notificationDay.getTime() === today.getTime()) {
      sections.today.push(notification);
    } else if (notificationDay.getTime() === yesterday.getTime()) {
      sections.yesterday.push(notification);
    } else if (notificationDay >= lastWeek) {
      sections.lastWeek.push(notification);
    } else if (notificationDay >= lastMonth) {
      sections.lastMonth.push(notification);
    } else {
      sections.older.push(notification);
    }
  }

  const result: NotificationSection[] = [];

  if (sections.today.length > 0)
    result.push({ title: "Today", data: sections.today });
  if (sections.yesterday.length > 0)
    result.push({ title: "Yesterday", data: sections.yesterday });
  if (sections.lastWeek.length > 0)
    result.push({ title: "Last Week", data: sections.lastWeek });
  if (sections.lastMonth.length > 0)
    result.push({ title: "Last Month", data: sections.lastMonth });
  if (sections.older.length > 0)
    result.push({ title: "Older", data: sections.older });

  return result;
}
