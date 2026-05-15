export const pinStatusValues = [
  "TODO",
  "IN_PROGRESS",
  "BLOCKED",
  "CANCELLED",
  "COMPLETE",
] as const;

export const activePinStatusFilterValues = [
  "TODO",
  "IN_PROGRESS",
  "BLOCKED",
  "CANCELLED",
] as const;

export const pinOwnershipFilterValues = [
  "assigned",
  "following",
  "unassigned",
  "team",
  "overview",
] as const;

export const pinPriorityFilterValues = [
  "PRIORITY",
  "OVERDUE",
  "DUE_SOON",
] as const;

export const recurrenceFrequencyValues = [
  "HOURLY",
  "DAILY",
  "WEEKLY",
  "BIWEEKLY",
  "MONTHLY",
  "EVERY_3_MONTHS",
  "EVERY_6_MONTHS",
  "YEARLY",
] as const;

export const updateScopeValues = ["this_instance", "this_and_future"] as const;

export type PinStatusValue = (typeof pinStatusValues)[number];
export type ActivePinStatusFilterValue =
  (typeof activePinStatusFilterValues)[number];
export type PinOwnershipFilterValue = (typeof pinOwnershipFilterValues)[number];
export type PinPriorityFilterValue = (typeof pinPriorityFilterValues)[number];
export type RecurrenceFrequencyValue =
  (typeof recurrenceFrequencyValues)[number];
export type UpdateScopeValue = (typeof updateScopeValues)[number];
