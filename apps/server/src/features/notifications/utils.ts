const FREQUENCY_TEXT: Record<string, string> = {
  HOURLY: "hourly",
  DAILY: "daily",
  WEEKLY: "weekly",
  BIWEEKLY: "biweekly",
  MONTHLY: "monthly",
  EVERY_3_MONTHS: "every 3 months",
  EVERY_6_MONTHS: "every 6 months",
  YEARLY: "yearly",
};

export const formatFrequency = (frequency: string): string =>
  FREQUENCY_TEXT[frequency] || "recurring";

export const formatStatus = (status: string): string =>
  status
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

export const addRecurringPrefix = (
  title: string,
  isRecurring: boolean,
): string =>
  isRecurring && !title.startsWith("[RECURRING]")
    ? `[RECURRING] ${title}`
    : title;
