export const DEFAULT_TIMEZONE = "America/New_York";

export const PIN_SCOPE = {
  ASSIGNED: "assigned",
  CREATED: "created",
  UNASSIGNED: "unassigned",
  FOLLOWING: "following",
  PRIVATE: "private",
  TEAM: "team",
};

export const PIN_STATUS = {
  TODO: "TODO",
  IN_PROGRESS: "IN_PROGRESS",
  BLOCKED: "BLOCKED",
  CANCELLED: "CANCELLED",
  COMPLETE: "COMPLETE",
  WONT_DO: "WONT_DO",
  DUE_SOON: "DUE_SOON",
  OVERDUE: "OVERDUE",
  PRIORITY: "PRIORITY",
};

export const PIN_LOG_ACTIONS = {
  CREATED: "created",
  ASSIGNED: "assigned",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
  REASSIGNED: "reassigned",
  STATUS_CHANGED: "status_changed",
  FOLLOWER_ADDED: "follower_added",
  FOLLOWER_REMOVED: "follower_removed",
  EDITED: "edited",
  DUE_DATE: "due_date",
  UNASSIGNED: "unassigned",
  CREATED_BY: "created_by",
  LOCATION: "Location",
  DEPARTMENT_UPDATED: "department_updated",
  ORIGINALLY_ASSIGNED: "originally_assigned",
};

export const getStatusOptionsMap = (colors) => ({
  [PIN_STATUS.TODO]: {
    label: "To Do",
    value: PIN_STATUS.TODO,
    icon: "circle",
    color: colors.iconBg.gray,
    textColor: colors.gray.medium,
  },
  [PIN_STATUS.IN_PROGRESS]: {
    label: "In Progress",
    value: PIN_STATUS.IN_PROGRESS,
    icon: "loader",
    color: colors.iconBg.blue,
    textColor: colors.blue.medium,
  },
  [PIN_STATUS.BLOCKED]: {
    label: "Blocked",
    value: PIN_STATUS.BLOCKED,
    icon: "alert-triangle",
    color: colors.iconBg.amber,
    textColor: colors.yellow.medium,
  },
  [PIN_STATUS.CANCELLED]: {
    label: "Cancelled",
    value: PIN_STATUS.CANCELLED,
    icon: "x-circle",
    color: colors.iconBg.red,
    textColor: colors.red.medium,
  },
  [PIN_STATUS.COMPLETE]: {
    label: "Complete",
    value: PIN_STATUS.COMPLETE,
    icon: "check-circle",
    color: colors.iconBg.green,
    textColor: colors.green.medium,
  },
});

export const STATUS_OPTIONS_MAP = getStatusOptionsMap({
  iconBg: {
    gray: "rgba(107, 114, 128, 0.15)",
    blue: "rgba(59, 130, 246, 0.10)",
    amber: "rgba(245, 158, 11, 0.10)",
    red: "rgba(239, 68, 68, 0.10)",
    green: "rgba(34, 197, 94, 0.10)",
  },
  gray: { medium: "#8E8E93" },
  blue: { medium: "#0073FF" },
  yellow: { medium: "#F59E0B" },
  red: { medium: "#D21919" },
  green: { medium: "#2E7D33" },
});

export const DEPARTMENT_VIEW_MODES = {
  MY: "my",
  OTHER: "other",
};

export const MAP_CENTER_LATITUDE = 40.808913;
export const MAP_CENTER_LONGITUDE = -74.068694;
