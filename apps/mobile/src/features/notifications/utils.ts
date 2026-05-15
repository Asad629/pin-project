import type { ColorPalette } from "shared/colors";

interface NotificationIconConfig {
  icon: string;
  color: string;
  textColor: string;
}

export const getNotificationIcon = (
  type: string,
  Colors: ColorPalette,
): NotificationIconConfig => {
  const NOTIFICATION_ICONS: Record<string, NotificationIconConfig> = {
    PIN_ASSIGNED: {
      icon: "map-pin",
      color: Colors.iconBg.orange,
      textColor: Colors.orange.medium,
    },
    PIN_OVERDUE: {
      icon: "alert-circle",
      color: Colors.iconBg.red,
      textColor: Colors.red.medium,
    },
    PIN_REMINDER: {
      icon: "clock",
      color: Colors.iconBg.blue,
      textColor: Colors.blue.medium,
    },
    PIN_REASSIGNED_FOLLOWERS: {
      icon: "repeat",
      color: Colors.iconBg.blue,
      textColor: Colors.blue.medium,
    },
    PIN_RESOLVED: {
      icon: "check-circle",
      color: Colors.iconBg.green,
      textColor: Colors.green.medium,
    },
    PIN_STATUS_CHANGED: {
      icon: "edit",
      color: Colors.iconBg.amber,
      textColor: Colors.yellow.medium,
    },
    FOLLOWER_ADDED: {
      icon: "users",
      color: Colors.iconBg.blue,
      textColor: Colors.blue.medium,
    },
    PIN_CREATED_AT_FOLLOWED_LOCATION: {
      icon: "map-pin",
      color: Colors.iconBg.blue,
      textColor: Colors.blue.medium,
    },
    PIN_UNASSIGNED: {
      icon: "user-x",
      color: Colors.iconBg.gray,
      textColor: Colors.ui.textSecondary,
    },
  };

  const DEFAULT_ICON: NotificationIconConfig = {
    icon: "map-pin",
    color: Colors.iconBg.gray,
    textColor: Colors.ui.textSecondary,
  };

  return NOTIFICATION_ICONS[type] || DEFAULT_ICON;
};

export const categorizeNotificationsByDate = (notifications) => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const lastWeek = new Date(today);
  lastWeek.setDate(lastWeek.getDate() - 7);
  const lastMonth = new Date(today);
  lastMonth.setMonth(lastMonth.getMonth() - 1);

  const sections = {
    today: [],
    yesterday: [],
    lastWeek: [],
    lastMonth: [],
    older: [],
  };

  notifications.forEach((notification) => {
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
  });

  const sectionList = [];

  if (sections.today.length > 0) {
    sectionList.push({ title: "Today", data: sections.today });
  }
  if (sections.yesterday.length > 0) {
    sectionList.push({ title: "Yesterday", data: sections.yesterday });
  }
  if (sections.lastWeek.length > 0) {
    sectionList.push({ title: "Last Week", data: sections.lastWeek });
  }
  if (sections.lastMonth.length > 0) {
    sectionList.push({ title: "Last Month", data: sections.lastMonth });
  }
  if (sections.older.length > 0) {
    sectionList.push({ title: "Older", data: sections.older });
  }

  return sectionList;
};
