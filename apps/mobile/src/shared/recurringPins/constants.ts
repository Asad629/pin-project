import type { RecurrenceFrequency } from "@pin/contracts/pins";
import { recurrenceFrequencyValues } from "@pin/contracts/pins/values";

export const DAY_NAMES = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
] as const;

export const DAY_TO_PLURAL_MAP: Record<string, string> = {
  Sun: "Sundays",
  Mon: "Mondays",
  Tue: "Tuesdays",
  Wed: "Wednesdays",
  Thu: "Thursdays",
  Fri: "Fridays",
  Sat: "Saturdays",
};

export const FREQUENCY_OPTIONS = [
  { label: "Hourly", value: "HOURLY" },
  { label: "Daily", value: "DAILY" },
  { label: "Weekly", value: "WEEKLY" },
  { label: "Biweekly", value: "BIWEEKLY" },
  { label: "Monthly", value: "MONTHLY" },
  { label: "Every 3 Months", value: "EVERY_3_MONTHS" },
  { label: "Every 6 Months", value: "EVERY_6_MONTHS" },
  { label: "Yearly", value: "YEARLY" },
] as const;

export const MAX_DAYS_TO_COMPLETE = {
  WEEKLY: 7,
  BIWEEKLY: 14,
  MONTHLY: 30,
  EVERY_3_MONTHS: 90,
  EVERY_6_MONTHS: 180,
  YEARLY: 365,
} as const;

export const RECURRENCE_DAYS = {
  STANDARD_DEFAULT: 30,
  LONG_FREQUENCY_DEFAULT: 365,
  HOURLY_DEFAULT: 7,
  STANDARD_MAX: 365,
  LONG_FREQUENCY_MAX: 730,
  HOURLY_MAX: 30,
  STANDARD_INCREMENT: 30,
  LONG_FREQUENCY_INCREMENT: 365,
  HOURLY_INCREMENT: 7,
} as const;

export const MAX_PROJECTED_OCCURRENCES = 500;

export const VALID_FREQUENCIES = new Set<RecurrenceFrequency>(
  recurrenceFrequencyValues,
);

export const isValidFrequency = (
  frequency: RecurrenceFrequency | string | null | undefined,
): boolean => {
  if (!frequency) return false;
  return VALID_FREQUENCIES.has(frequency as RecurrenceFrequency);
};
