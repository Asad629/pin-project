import { TZDate } from "@date-fns/tz";
import {
  parseISO,
  setHours,
  setMilliseconds,
  setMinutes,
  setSeconds,
} from "date-fns";

import type { RecurrenceFrequency } from "./types";

export const setToMidnight = (date: Date): Date =>
  setMilliseconds(setSeconds(setMinutes(setHours(date, 0), 0), 0), 0);

export const setToTime = (
  date: Date,
  hours: number,
  minutes: number = 0,
): Date =>
  setMilliseconds(setSeconds(setMinutes(setHours(date, hours), minutes), 0), 0);

export const setToEndOfDay = (date: Date): Date =>
  setMilliseconds(setSeconds(setMinutes(setHours(date, 23), 59), 59), 999);

export const parseISOToMidnight = (
  dateString: string,
  timezone: string,
): TZDate => {
  const parsed = parseISO(dateString);
  return new TZDate(
    parsed.getUTCFullYear(),
    parsed.getUTCMonth(),
    parsed.getUTCDate(),
    0,
    0,
    0,
    timezone,
  );
};

export const parseISOToLocalMidnight = (dateString: string): Date => {
  const parsed = parseISO(dateString);
  return new Date(
    parsed.getUTCFullYear(),
    parsed.getUTCMonth(),
    parsed.getUTCDate(),
    0,
    0,
    0,
    0,
  );
};

export const parseTimeString = (
  timeString: string,
): { hours: number; minutes: number } => {
  if (!/^\d{2}:\d{2}$/.test(timeString)) {
    throw new Error(`Invalid time format: "${timeString}" (expected HH:MM)`);
  }
  const [hours, minutes] = timeString.split(":").map(Number);
  if (hours > 23 || minutes > 59) {
    throw new Error(`Time out of range: "${timeString}"`);
  }
  return { hours, minutes };
};

export const isMonthlyAnchored = (frequency: RecurrenceFrequency): boolean =>
  frequency === "MONTHLY" ||
  frequency === "EVERY_3_MONTHS" ||
  frequency === "EVERY_6_MONTHS" ||
  frequency === "YEARLY";

export const getAnchorDay = (
  recurrence: { frequency: RecurrenceFrequency; startDateTime: Date },
  timezone: string,
): number | undefined =>
  isMonthlyAnchored(recurrence.frequency)
    ? new TZDate(recurrence.startDateTime, timezone).getDate()
    : undefined;
