import type { PinRecurrenceData } from "@pin/contracts/entities";
import type { RecurrenceFrequency } from "@pin/contracts/pins";
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);
dayjs.extend(timezone);

const DEFAULT_TIMEZONE = "America/New_York";

const DAY_TO_PLURAL_MAP: Record<string, string> = {
  Sun: "Sundays",
  Mon: "Mondays",
  Tue: "Tuesdays",
  Wed: "Wednesdays",
  Thu: "Thursdays",
  Fri: "Fridays",
  Sat: "Saturdays",
};

function getDaySuffix(day: number, includeMonthEndNote = false): string {
  if (day === 31 && includeMonthEndNote) return "st (or last day of month)";
  if (day === 1 || day === 21 || day === 31) return "st";
  if (day === 2 || day === 22) return "nd";
  if (day === 3 || day === 23) return "rd";
  return "th";
}

export function formatRecurrenceSummary(
  recurrence?: PinRecurrenceData | null,
  isParent?: boolean,
  hideRecurringPrefix?: boolean,
  tz: string = DEFAULT_TIMEZONE,
  dueDateTime?: string | null,
): string | null {
  if (!recurrence) {
    return null;
  }

  const labelMap: Record<PinRecurrenceData["frequency"], string> = {
    HOURLY: "hourly",
    DAILY: "daily",
    WEEKLY: "weekly",
    BIWEEKLY: "biweekly",
    MONTHLY: "monthly",
    EVERY_3_MONTHS: "every 3 months",
    EVERY_6_MONTHS: "every 6 months",
    YEARLY: "yearly",
  };

  const baseLabel = labelMap[recurrence.frequency] ?? recurrence.frequency;

  const formatResult = (text: string): string => {
    if (hideRecurringPrefix) {
      return text.charAt(0).toUpperCase() + text.slice(1);
    }
    return `Recurring ${text}`;
  };

  if (recurrence.frequency === "WEEKLY" && recurrence.dayOfWeek) {
    const pluralDay =
      DAY_TO_PLURAL_MAP[recurrence.dayOfWeek] || recurrence.dayOfWeek;

    if (
      isParent &&
      recurrence.daysToComplete !== undefined &&
      recurrence.daysToComplete > 0
    ) {
      return formatResult(
        `${baseLabel} on ${pluralDay} (${recurrence.daysToComplete} day${recurrence.daysToComplete > 1 ? "s" : ""} to complete)`,
      );
    }

    return formatResult(`${baseLabel} on ${pluralDay}`);
  }

  if (recurrence.frequency === "MONTHLY" && recurrence.nextOccurrence) {
    const nextOccurrenceDate = dayjs(recurrence.nextOccurrence).tz(tz);
    const dayOfMonth = nextOccurrenceDate.date();
    const ordinal = `${dayOfMonth}${getDaySuffix(dayOfMonth, true)}`;

    if (
      isParent &&
      recurrence.daysToComplete !== undefined &&
      recurrence.daysToComplete > 0
    ) {
      return formatResult(
        `${baseLabel} on the ${ordinal} (${recurrence.daysToComplete} day${recurrence.daysToComplete > 1 ? "s" : ""} to complete)`,
      );
    }

    return formatResult(`${baseLabel} on the ${ordinal}`);
  }

  if (recurrence.frequency === "EVERY_3_MONTHS") {
    const prefix = hideRecurringPrefix ? "Every" : "Repeats every";
    return `${prefix} 3 months`;
  }

  if (recurrence.frequency === "EVERY_6_MONTHS") {
    const prefix = hideRecurringPrefix ? "Every" : "Repeats every";
    return `${prefix} 6 months`;
  }

  if (recurrence.frequency === "HOURLY") {
    if (!isParent && dueDateTime) {
      const instanceDate = dayjs(dueDateTime).tz(tz);
      const localInstanceTime = instanceDate.local().format("h:mm A");
      return formatResult(`hourly · ${localInstanceTime}`);
    }

    const startTime = recurrence.hourlyStartTime || "09:00";
    const endTime = recurrence.hourlyEndTime || "17:00";

    const today = dayjs().format("YYYY-MM-DD");
    const zonedStartTime = dayjs.tz(`${today} ${startTime}`, tz);
    const zonedEndTime = dayjs.tz(`${today} ${endTime}`, tz);
    const localStartTime = zonedStartTime.local().format("h:mm A");
    const localEndTime = zonedEndTime.local().format("h:mm A");

    return formatResult(`hourly from ${localStartTime} to ${localEndTime}`);
  }

  if (recurrence.frequency === "YEARLY" && recurrence.nextOccurrence) {
    const nextOccurrenceDate = dayjs(recurrence.nextOccurrence).tz(tz);
    const monthName = nextOccurrenceDate.format("MMMM");
    const dayOfMonth = nextOccurrenceDate.date();
    const ordinal = `${dayOfMonth}${getDaySuffix(dayOfMonth, true)}`;

    if (
      isParent &&
      recurrence.daysToComplete !== undefined &&
      recurrence.daysToComplete > 0
    ) {
      return formatResult(
        `${baseLabel} on ${monthName} ${ordinal} (${recurrence.daysToComplete} day${recurrence.daysToComplete > 1 ? "s" : ""} to complete)`,
      );
    }

    return formatResult(`${baseLabel} on ${monthName} ${ordinal}`);
  }

  const timeLabel = recurrence.timeOfDay
    ? (() => {
        try {
          const today = dayjs().format("YYYY-MM-DD");
          const zonedTime = dayjs.tz(`${today} ${recurrence.timeOfDay}`, tz);
          const localTime = zonedTime.local();
          const localTimeString = localTime.format("h:mm A");
          return ` at ${localTimeString}`;
        } catch (error) {
          console.error("Display error:", error);
          return ` at ${dayjs(recurrence.timeOfDay, "HH:mm").format("h:mm A")}`;
        }
      })()
    : "";

  return formatResult(`${baseLabel}${timeLabel}`);
}

export function getFrequencyFlags(frequency: RecurrenceFrequency | undefined) {
  const isHourly = frequency === "HOURLY";
  const isDaily = frequency === "DAILY";
  const isWeekly = frequency === "WEEKLY";
  const isBiweekly = frequency === "BIWEEKLY";
  const isMonthly = frequency === "MONTHLY";
  const isEvery3Months = frequency === "EVERY_3_MONTHS";
  const isEvery6Months = frequency === "EVERY_6_MONTHS";
  const isYearly = frequency === "YEARLY";

  const usesFirstOccurrence = true;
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
    usesFirstOccurrence,
    usesDaysToComplete,
  };
}
