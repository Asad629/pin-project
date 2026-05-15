export const projectStatusValues = ["ACTIVE", "COMPLETED"] as const;

export const projectLogActionValues = [
  "CREATED",
  "EDITED",
  "DELETED",
  "COMPLETE",
  "UPDATED_CATEGORY",
  "ADDED_CATEGORY",
  "REMOVED_CATEGORY",
  "ADDED_PIN",
  "REMOVED_PIN",
  "ADDED_USER",
  "REMOVED_USER",
  "FOLLOWERS_ADDED",
  "FOLLOWERS_REMOVED",
  "REOPEN",
] as const;

export type ProjectStatusValue = (typeof projectStatusValues)[number];
export type ProjectLogActionValue = (typeof projectLogActionValues)[number];
