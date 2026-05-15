import { TZDate } from "@date-fns/tz";
import type { PinRecurrence } from "@pin/database/generated/client";
import {
  addDays,
  addHours,
  addMonths,
  addWeeks,
  addYears,
  getDaysInMonth,
  isAfter,
  setDate,
  setMinutes,
} from "date-fns";

import { getAnchorDay, parseTimeString, setToTime } from "./date-helpers";
import type {
  PinWithRecurrence,
  RecurrenceFrequency,
  SchedulingContext,
} from "./types";
import { toSchedulingContext } from "./types";

export const DAY_NAMES = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
] as const;

export const DEFAULT_TIMEZONE = "America/New_York";
export const DEFAULT_HOURLY_START = "09:00";
export const DEFAULT_HOURLY_END = "17:00";

const applyAnchorDay = (date: Date, anchorDay?: number): Date => {
  if (anchorDay == null) return date;
  const maxDay = getDaysInMonth(date);
  const targetDay = Math.min(anchorDay, maxDay);
  if (date.getDate() === targetDay) return date;
  return setDate(date, targetDay);
};

export const advanceByFrequency = (
  zonedDate: Date,
  frequency: RecurrenceFrequency,
  anchorDay?: number,
): Date => {
  switch (frequency) {
    case "HOURLY":
      return addHours(zonedDate, 1);
    case "DAILY":
      return addDays(zonedDate, 1);
    case "WEEKLY":
      return addWeeks(zonedDate, 1);
    case "BIWEEKLY":
      return addWeeks(zonedDate, 2);
    case "MONTHLY":
      return applyAnchorDay(addMonths(zonedDate, 1), anchorDay);
    case "EVERY_3_MONTHS":
      return applyAnchorDay(addMonths(zonedDate, 3), anchorDay);
    case "EVERY_6_MONTHS":
      return applyAnchorDay(addMonths(zonedDate, 6), anchorDay);
    case "YEARLY":
      return applyAnchorDay(addYears(zonedDate, 1), anchorDay);
    default:
      return addDays(zonedDate, 1);
  }
};

export const getRecurrenceFromPin = (
  pin: PinWithRecurrence,
): PinRecurrence | null => {
  return pin.recurrence || null;
};

export const calculateNextOccurrence = (
  baseDate: Date,
  frequency: RecurrenceFrequency,
  time: string,
  day?: string,
  timezone: string = DEFAULT_TIMEZONE,
  anchorDay?: number,
): Date => {
  const { hours, minutes } = parseTimeString(time);
  const base = new TZDate(baseDate, timezone);

  let nextDate = setToTime(base, hours, minutes);

  if ((frequency === "WEEKLY" || frequency === "BIWEEKLY") && day) {
    const targetDay = DAY_NAMES.findIndex((d) => d === day);
    if (targetDay !== -1) {
      const currentDay = nextDate.getDay();
      let daysToAdd = targetDay - currentDay;
      if (daysToAdd < 0) {
        daysToAdd += 7;
      }
      if (daysToAdd > 0) {
        nextDate = addDays(nextDate, daysToAdd);
      }
    }
  }

  while (nextDate < baseDate) {
    nextDate = advanceByFrequency(nextDate, frequency, anchorDay);
  }

  return nextDate;
};

export const calculateNextHourlyOccurrence = (
  baseDate: Date,
  hourlyStartTime: string,
  hourlyEndTime: string,
  timezone: string = DEFAULT_TIMEZONE,
): Date => {
  const { hours: startHour, minutes: startMinute } =
    parseTimeString(hourlyStartTime);
  const { hours: endHour, minutes: endMinute } = parseTimeString(hourlyEndTime);

  const zonedBase = new TZDate(baseDate, timezone);
  const currentHour = zonedBase.getHours();
  const currentMinute = zonedBase.getMinutes();

  const isOvernight =
    endHour < startHour || (endHour === startHour && endMinute < startMinute);

  const isHourInWindow = (hour: number): boolean => {
    if (isOvernight) {
      return hour >= startHour || hour <= endHour;
    }
    return hour >= startHour && hour <= endHour;
  };

  const findNextValidHour = (
    fromHour: number,
    fromMinute: number,
  ): { hour: number; daysToAdd: number } => {
    if (
      fromHour < startHour ||
      (fromHour === startHour && fromMinute < startMinute)
    ) {
      return { hour: startHour, daysToAdd: 0 };
    }

    if (isHourInWindow(fromHour)) {
      if (fromMinute > 0) {
        const nextHour = (fromHour + 1) % 24;
        if (isHourInWindow(nextHour)) {
          return { hour: nextHour, daysToAdd: nextHour < fromHour ? 1 : 0 };
        }
        return { hour: startHour, daysToAdd: 1 };
      }
      return { hour: fromHour, daysToAdd: 0 };
    }

    if (isOvernight) {
      if (fromHour > endHour && fromHour < startHour) {
        return { hour: startHour, daysToAdd: 0 };
      }
      return { hour: startHour, daysToAdd: 0 };
    } else {
      if (fromHour > endHour || (fromHour === endHour && fromMinute > 0)) {
        return { hour: startHour, daysToAdd: 1 };
      }
      return { hour: startHour, daysToAdd: 0 };
    }
  };

  const { hour: nextHour, daysToAdd } = findNextValidHour(
    currentHour,
    currentMinute,
  );

  let nextOccurrence = setToTime(zonedBase, nextHour, 0);

  if (daysToAdd > 0) {
    nextOccurrence = addDays(nextOccurrence, daysToAdd);
  }

  return nextOccurrence;
};

export const advanceHourlyOccurrence = (
  currentOccurrence: Date,
  hourlyStartTime: string,
  hourlyEndTime: string,
  timezone: string = DEFAULT_TIMEZONE,
): Date => {
  const slightlyAfter = new TZDate(currentOccurrence, timezone);
  const adjusted = setMinutes(slightlyAfter, 1);

  return calculateNextHourlyOccurrence(
    adjusted,
    hourlyStartTime,
    hourlyEndTime,
    timezone,
  );
};

export const calculateDueDateTime = (
  nextOccurrence: Date,
  frequency: RecurrenceFrequency,
  scheduling: SchedulingContext,
  timezone: string,
  time?: string,
): Date => {
  if (frequency === "HOURLY") return nextOccurrence;
  if (frequency === "DAILY") return nextOccurrence;

  if (scheduling.daysToComplete > 0) {
    const zonedNext = new TZDate(nextOccurrence, timezone);
    const advanced = addDays(zonedNext, scheduling.daysToComplete);
    if (time) {
      const { hours, minutes } = parseTimeString(time);
      return setToTime(advanced, hours, minutes);
    }
    return advanced;
  }

  return nextOccurrence;
};

export interface AdvanceResult {
  nextOccurrence: Date;
  shouldDeactivate: boolean;
}

export const advanceToNextOccurrence = (
  currentOccurrence: Date,
  recurrence: {
    frequency: RecurrenceFrequency;
    endDateTime?: Date | null;
    timezone: string;
    anchorDay?: number;
  },
  scheduling: SchedulingContext,
): AdvanceResult => {
  const { frequency, endDateTime, timezone, anchorDay } = recurrence;
  let nextOccurrence: Date;

  if (frequency === "HOURLY") {
    nextOccurrence = advanceHourlyOccurrence(
      currentOccurrence,
      scheduling.hourlyStartTime || DEFAULT_HOURLY_START,
      scheduling.hourlyEndTime || DEFAULT_HOURLY_END,
      timezone,
    );
  } else {
    const zonedDate = new TZDate(currentOccurrence, timezone);
    nextOccurrence = advanceByFrequency(zonedDate, frequency, anchorDay);
  }

  const shouldDeactivate = endDateTime
    ? isAfter(nextOccurrence, endDateTime)
    : false;

  return { nextOccurrence, shouldDeactivate };
};

export const calculateProjectedOccurrences = (
  recurrence: {
    frequency: RecurrenceFrequency;
    nextOccurrence: Date;
    endDateTime?: Date | null;
    timezone: string;
    scheduling: SchedulingContext;
    anchorDay?: number;
  },
  limit: number,
): Array<{ date: Date; dueDate: Date }> => {
  const projections: Array<{ date: Date; dueDate: Date }> = [];
  const {
    frequency,
    nextOccurrence,
    endDateTime,
    timezone,
    scheduling,
    anchorDay,
  } = recurrence;

  const now = new Date();
  const hourlyStartTime = scheduling.hourlyStartTime || DEFAULT_HOURLY_START;
  const hourlyEndTime = scheduling.hourlyEndTime || DEFAULT_HOURLY_END;
  const endDateZoned = endDateTime ? new TZDate(endDateTime, timezone) : null;

  let current = nextOccurrence;
  if (frequency === "HOURLY" && current < now) {
    current = calculateNextHourlyOccurrence(
      now,
      hourlyStartTime,
      hourlyEndTime,
      timezone,
    );
  }

  const maxIterations = limit * 10;
  for (let i = 0; i < maxIterations && projections.length < limit; i++) {
    const currentZoned = new TZDate(current, timezone);

    if (endDateZoned && isAfter(currentZoned, endDateZoned)) break;

    if (current >= now) {
      let dueDate: Date;
      if (frequency === "HOURLY") {
        dueDate = addHours(currentZoned, 1);
      } else if (scheduling.daysToComplete > 0) {
        const advanced = addDays(currentZoned, scheduling.daysToComplete);
        const time =
          currentZoned.getHours().toString().padStart(2, "0") +
          ":" +
          currentZoned.getMinutes().toString().padStart(2, "0");
        const { hours, minutes } = parseTimeString(time);
        dueDate = setToTime(advanced, hours, minutes);
      } else {
        dueDate = currentZoned;
      }

      projections.push({
        date: current,
        dueDate,
      });
    }

    if (frequency === "HOURLY") {
      current = advanceHourlyOccurrence(
        current,
        hourlyStartTime,
        hourlyEndTime,
        timezone,
      );
    } else {
      const { nextOccurrence: next } = advanceToNextOccurrence(
        current,
        { frequency, timezone, anchorDay },
        scheduling,
      );
      current = next;
    }
  }

  return projections;
};

export const calculateEndDateFromOccurrences = (
  recurrence: PinRecurrence,
  occurrencesCount: number,
  timezone: string,
): Date => {
  const scheduling = toSchedulingContext(recurrence);
  const anchorDay = getAnchorDay(recurrence, timezone);
  const now = new Date();
  let calculatedDate = recurrence.nextOccurrence;

  if (recurrence.frequency === "HOURLY" && calculatedDate < now) {
    const hourlyStartTime = scheduling.hourlyStartTime || DEFAULT_HOURLY_START;
    const hourlyEndTime = scheduling.hourlyEndTime || DEFAULT_HOURLY_END;
    calculatedDate = calculateNextHourlyOccurrence(
      now,
      hourlyStartTime,
      hourlyEndTime,
      timezone,
    );
  }

  for (let i = 0; i < occurrencesCount - 1; i++) {
    const { nextOccurrence } = advanceToNextOccurrence(
      calculatedDate,
      {
        frequency: recurrence.frequency,
        endDateTime: null,
        timezone,
        anchorDay,
      },
      scheduling,
    );
    calculatedDate = nextOccurrence;
  }

  return calculatedDate;
};
