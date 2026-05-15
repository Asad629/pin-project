import type { RecurrenceFrequency } from "@pin/contracts/pins";
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import { DEFAULT_TIMEZONE } from "src/constants";
import { getDaySuffix } from "./helpers";
import { calculateHourlyPinsPerDay } from "./time";

dayjs.extend(utc);
dayjs.extend(timezone);

export const formatFrequencyText = (frequency: RecurrenceFrequency): string => {
  switch (frequency) {
    case "HOURLY":
      return "hour";
    case "DAILY":
      return "day";
    case "WEEKLY":
      return "week";
    case "BIWEEKLY":
      return "2 weeks";
    case "MONTHLY":
      return "month";
    case "EVERY_3_MONTHS":
      return "3 months";
    case "EVERY_6_MONTHS":
      return "6 months";
    case "YEARLY":
      return "year";
  }
};

export const formatFrequencyLabel = (
  frequency: RecurrenceFrequency,
): string => {
  switch (frequency) {
    case "HOURLY":
      return "Hourly";
    case "DAILY":
      return "Daily";
    case "WEEKLY":
      return "Weekly";
    case "BIWEEKLY":
      return "Biweekly";
    case "MONTHLY":
      return "Monthly";
    case "EVERY_3_MONTHS":
      return "Every 3 Months";
    case "EVERY_6_MONTHS":
      return "Every 6 Months";
    case "YEARLY":
      return "Yearly";
  }
};

export const formatFrequencyAdverb = (
  frequency: RecurrenceFrequency,
): string => {
  switch (frequency) {
    case "MONTHLY":
      return "each month";
    case "EVERY_3_MONTHS":
      return "every 3 months";
    case "EVERY_6_MONTHS":
      return "every 6 months";
    case "YEARLY":
      return "every year";
    default:
      return formatFrequencyText(frequency);
  }
};

export const formatOrdinalDay = (
  dayOfMonth: number,
  includeMonthEndNote = false,
): string => {
  const suffix = getDaySuffix(dayOfMonth, includeMonthEndNote);
  return `${dayOfMonth}${suffix}`;
};

export const formatHourlyTime = (
  time: string,
  tz: string = DEFAULT_TIMEZONE,
): string => {
  const today = dayjs().format("YYYY-MM-DD");
  const zonedTime = dayjs.tz(`${today} ${time}`, tz);
  return zonedTime.local().format("h:mm A");
};

export const formatHourlyScheduleText = (
  startTime: string,
  endTime: string,
  includeOvernight = true,
  tz: string = DEFAULT_TIMEZONE,
): string => {
  const formattedStart = formatHourlyTime(startTime, tz);
  const formattedEnd = formatHourlyTime(endTime, tz);
  const pinsPerDay = calculateHourlyPinsPerDay(startTime, endTime);

  const startHour = parseInt(startTime.split(":")[0]);
  const endHour = parseInt(endTime.split(":")[0]);
  const isOvernight = endHour < startHour;

  if (includeOvernight && isOvernight) {
    return `every hour from ${formattedStart} to ${formattedEnd} (overnight, ${pinsPerDay} pins per day)`;
  }
  return `every hour from ${formattedStart} to ${formattedEnd} (${pinsPerDay} pins per day)`;
};

export const formatSimpleHourlySchedule = (
  startTime: string,
  endTime: string,
): string => {
  const formattedStart = dayjs(startTime, "HH:mm").format("h:mm A");
  const formattedEnd = dayjs(endTime, "HH:mm").format("h:mm A");
  const pinsPerDay = calculateHourlyPinsPerDay(startTime, endTime);
  return `every hour between ${formattedStart} and ${formattedEnd}. (${pinsPerDay} pins per day)`;
};

export const formatRelativeDate = (
  dateString: string | null | undefined,
  options: {
    fallback?: string;
    format?: string;
    lowercase?: boolean;
  } = {},
): string => {
  const {
    fallback = "Select date",
    format = "MMM D, YYYY",
    lowercase = false,
  } = options;

  if (!dateString) return fallback;

  const date = dayjs(dateString);
  const today = dayjs().startOf("day");
  const tomorrow = today.add(1, "day");

  let result: string;
  if (date.isSame(today, "day")) {
    result = "Today";
  } else if (date.isSame(tomorrow, "day")) {
    result = "Tomorrow";
  } else {
    result = date.format(format);
  }

  return lowercase ? result.toLowerCase() : result;
};

export const getRelativeDateText = (dateString: string): string | null => {
  const date = dayjs(dateString);
  const today = dayjs().startOf("day");
  const tomorrow = today.add(1, "day");

  if (date.isSame(today, "day")) return "today";
  if (date.isSame(tomorrow, "day")) return "tomorrow";
  return null;
};

export const formatScheduleDate = (
  dateString: string | null | undefined,
  format = "MMM D, YYYY",
): string => {
  if (!dateString) return "Select date";
  return dayjs(dateString).format(format);
};
