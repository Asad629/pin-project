import type { RecurrenceFrequency } from "@pin/contracts/pins";
import dayjs from "dayjs";

interface SeriesStatusInput {
  active?: boolean;
  endDateTime?: string | null;
  pausedAt?: string | null;
}

interface SeriesStatus {
  isEnded: boolean;
  isScheduledToEnd: boolean;
  isPaused: boolean;
  isActive: boolean;
}

export const getSeriesStatus = (
  series: SeriesStatusInput | undefined | null,
): SeriesStatus => {
  if (!series)
    return {
      isEnded: false,
      isScheduledToEnd: false,
      isPaused: false,
      isActive: false,
    };

  const hasEndDate = !!series.endDateTime;
  const isEndDateInPast =
    hasEndDate && dayjs(series.endDateTime).isBefore(dayjs());
  const isEnded = series.active === false || !!isEndDateInPast;
  const isScheduledToEnd = hasEndDate && !isEndDateInPast;
  const isPaused = !!series.pausedAt && !isEnded;
  const isActive = !isEnded && !isPaused;

  return { isEnded, isScheduledToEnd, isPaused, isActive };
};

export interface FrequencyFlags {
  isHourly: boolean;
  isDaily: boolean;
  isWeekly: boolean;
  isBiweekly: boolean;
  isMonthly: boolean;
  isEvery3Months: boolean;
  isEvery6Months: boolean;
  isYearly: boolean;
  isLongFrequency: boolean;
  usesDaysToComplete: boolean;
  hidesTime: boolean;
}

export const getFrequencyFlags = (
  frequency: RecurrenceFrequency | string | undefined,
): FrequencyFlags => {
  const isHourly = frequency === "HOURLY";
  const isDaily = frequency === "DAILY";
  const isWeekly = frequency === "WEEKLY";
  const isBiweekly = frequency === "BIWEEKLY";
  const isMonthly = frequency === "MONTHLY";
  const isEvery3Months = frequency === "EVERY_3_MONTHS";
  const isEvery6Months = frequency === "EVERY_6_MONTHS";
  const isYearly = frequency === "YEARLY";

  const isLongFrequency = isEvery3Months || isEvery6Months || isYearly;
  const usesDaysToComplete =
    isWeekly ||
    isBiweekly ||
    isMonthly ||
    isEvery3Months ||
    isEvery6Months ||
    isYearly;

  return {
    isHourly,
    isDaily,
    isWeekly,
    isBiweekly,
    isMonthly,
    isEvery3Months,
    isEvery6Months,
    isYearly,
    isLongFrequency,
    usesDaysToComplete,
    hidesTime: usesDaysToComplete,
  };
};

export const getDaySuffix = (
  day: number,
  includeMonthEndNote = false,
): string => {
  if (day === 31 && includeMonthEndNote) return "st (or last day of month)";
  if (day === 1 || day === 21 || day === 31) return "st";
  if (day === 2 || day === 22) return "nd";
  if (day === 3 || day === 23) return "rd";
  return "th";
};

export const getDaysToCompleteFriendlyText = (
  days: number | undefined,
): string => {
  if (days === undefined || days === null) return "0 days";

  switch (days) {
    case 0:
      return "Due same day";
    case 1:
      return "1 day to complete";
    case 7:
      return "1 week to complete";
    default:
      return `${days} days to complete`;
  }
};
