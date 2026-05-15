import type { PinRecurrenceData } from "@pin/contracts/entities";
import type { RecurrenceFrequency } from "@pin/contracts/pins";
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import { DEFAULT_TIMEZONE } from "src/constants";
import { DAY_TO_PLURAL_MAP } from "../constants";
import {
  formatFrequencyAdverb,
  formatFrequencyLabel,
  formatFrequencyText,
  formatHourlyScheduleText,
  formatSimpleHourlySchedule,
  getRelativeDateText,
} from "./formatters";
import { getDaySuffix, getFrequencyFlags } from "./helpers";

dayjs.extend(utc);
dayjs.extend(timezone);

interface RecurrenceSummaryInput {
  frequency: RecurrenceFrequency;
  dayOfWeek?: string | null;
  daysToComplete?: number;
  nextOccurrence?: string | null;
  timeOfDay?: string | null;
  hourlyStartTime?: string | null;
  hourlyEndTime?: string | null;
}

export const formatCreationScheduleText = (
  frequency: RecurrenceFrequency,
  firstOccurrenceDate: string,
  daysToComplete: number,
): string => {
  const creationDate = dayjs(firstOccurrenceDate);
  const dayOfMonth = creationDate.date();

  if (frequency === "WEEKLY" || frequency === "BIWEEKLY") {
    const fullDayName = creationDate.format("dddd");
    if (daysToComplete === 0) {
      return `Pins will be created every ${fullDayName} and due the same day.`;
    }
    return `Pins will be created every ${fullDayName}, due ${daysToComplete} day${daysToComplete === 1 ? "" : "s"} later.`;
  }

  const daySuffix = getDaySuffix(dayOfMonth, true);
  const frequencyAdverb = formatFrequencyAdverb(frequency);

  if (frequency === "MONTHLY") {
    if (daysToComplete === 0) {
      return `Pins will be created on the ${dayOfMonth}${daySuffix} of ${frequencyAdverb} and due the same day.`;
    }
    return `Pins will be created on the ${dayOfMonth}${daySuffix} of ${frequencyAdverb}, due ${daysToComplete} day${daysToComplete === 1 ? "" : "s"} later.`;
  }

  if (frequency === "EVERY_3_MONTHS" || frequency === "EVERY_6_MONTHS") {
    const monthShort = creationDate.format("MM");
    const dayShort = creationDate.format("DD");

    if (daysToComplete === 0) {
      return `Pins will be created ${frequencyAdverb} on the ${dayOfMonth}${daySuffix} (${monthShort}/${dayShort}) and due the same day.`;
    }
    return `Pins will be created ${frequencyAdverb} starting ${creationDate.format("MMM D")}, due ${daysToComplete} day${daysToComplete === 1 ? "" : "s"} later.`;
  }

  if (frequency === "YEARLY") {
    const monthName = creationDate.format("MMMM");
    if (daysToComplete === 0) {
      return `Pins will be created every year on ${monthName} ${dayOfMonth}${daySuffix} and due the same day.`;
    }
    return `Pins will be created every year on ${monthName} ${dayOfMonth}${daySuffix}, due ${daysToComplete} day${daysToComplete === 1 ? "" : "s"} later.`;
  }

  return "";
};

export interface ScheduleSummaryInput {
  frequency: RecurrenceFrequency;
  firstOccurrenceDate?: string | null;
  daysToComplete?: number;
  hourlyStartTime?: string | null;
  hourlyEndTime?: string | null;
  timeOfDay?: string | null;
}

export interface ScheduleSummaryOptions {
  validate?: boolean;
  useDetailedHourly?: boolean;
  formatTime?: () => string;
}

export const generateScheduleSummary = (
  input: ScheduleSummaryInput,
  options: ScheduleSummaryOptions = {},
): string => {
  const { validate = false, useDetailedHourly = false, formatTime } = options;
  const flags = getFrequencyFlags(input.frequency);

  if (flags.isHourly) {
    if (validate) {
      if (!input.firstOccurrenceDate) {
        return "Select a start date to see the schedule summary.";
      }
      if (!input.hourlyStartTime || !input.hourlyEndTime) {
        return "Select start and end times to see the schedule summary.";
      }
    }

    const startTime = input.hourlyStartTime || "09:00";
    const endTime = input.hourlyEndTime || "17:00";
    const relativeDate = input.firstOccurrenceDate
      ? getRelativeDateText(input.firstOccurrenceDate)
      : null;
    const startText =
      relativeDate ||
      (input.firstOccurrenceDate
        ? dayjs(input.firstOccurrenceDate).format("MMMM Do, YYYY")
        : "a selected date");

    const scheduleText = useDetailedHourly
      ? formatHourlyScheduleText(startTime, endTime)
      : formatSimpleHourlySchedule(startTime, endTime);

    const suffix = validate ? "." : "";
    return `Starting ${startText}, a pin will be created ${scheduleText}${suffix}`;
  }

  if (flags.isDaily) {
    if (validate && !input.firstOccurrenceDate) {
      return "Select a start date to see the schedule summary.";
    }

    const relativeDate = input.firstOccurrenceDate
      ? getRelativeDateText(input.firstOccurrenceDate)
      : null;
    const startText =
      relativeDate ||
      (input.firstOccurrenceDate
        ? dayjs(input.firstOccurrenceDate).format("MMMM Do, YYYY")
        : "a selected date");

    const timeText = formatTime ? formatTime() : input.timeOfDay || "9:00 AM";
    if (validate) {
      return `Starting ${startText}, a pin will be created daily at ${timeText} and will be due the same day.`;
    }
    return `A new pin will be created every day starting ${startText} at ${timeText}.`;
  }

  if (flags.usesDaysToComplete) {
    if (validate && !input.firstOccurrenceDate) {
      return "Select a start date to see the schedule summary.";
    }

    if (input.firstOccurrenceDate) {
      const scheduleText = formatCreationScheduleText(
        input.frequency,
        input.firstOccurrenceDate,
        input.daysToComplete ?? 0,
      );

      if (validate) {
        const relativeDate = getRelativeDateText(input.firstOccurrenceDate);
        const startDateText =
          relativeDate ||
          dayjs(input.firstOccurrenceDate).format("ddd MMM DD, YYYY");
        return `${scheduleText}\n\nFirst creation date: ${startDateText}.`;
      }

      return scheduleText;
    }

    const frequencyText = formatFrequencyText(input.frequency);
    const daysText =
      input.daysToComplete === 0 || input.daysToComplete === undefined
        ? "due the same day"
        : `due ${input.daysToComplete} days later`;
    return `A new pin will be created every ${frequencyText}, ${daysText}.`;
  }

  return "";
};

export const formatRecurrenceSummary = (
  recurrence?: RecurrenceSummaryInput | PinRecurrenceData | null,
  isParent?: boolean,
  hideRecurringPrefix?: boolean,
  tz: string = DEFAULT_TIMEZONE,
  dueDateTime?: string | null,
): string | null => {
  if (!recurrence) {
    return null;
  }

  const baseLabel =
    formatFrequencyLabel(
      recurrence.frequency as RecurrenceFrequency,
    )?.toLowerCase() ?? recurrence.frequency;

  const formatResult = (text: string): string => {
    if (hideRecurringPrefix) {
      return text.charAt(0).toUpperCase() + text.slice(1);
    }
    return `Recurring ${text}`;
  };

  if (
    (recurrence.frequency === "WEEKLY" ||
      recurrence.frequency === "BIWEEKLY") &&
    recurrence.dayOfWeek
  ) {
    const pluralDay =
      DAY_TO_PLURAL_MAP[recurrence.dayOfWeek] || recurrence.dayOfWeek;

    if (isParent && recurrence.daysToComplete !== undefined) {
      if (recurrence.daysToComplete === 0) {
        return formatResult(`${baseLabel} on ${pluralDay}, due same day`);
      }
      return formatResult(
        `${baseLabel} on ${pluralDay}, due ${recurrence.daysToComplete} day${recurrence.daysToComplete === 1 ? "" : "s"} later`,
      );
    }

    return formatResult(`${baseLabel} on ${pluralDay}`);
  }

  if (recurrence.frequency === "MONTHLY" && recurrence.nextOccurrence) {
    const nextOccurrenceDate = dayjs(recurrence.nextOccurrence).tz(tz);

    if (isParent && recurrence.daysToComplete !== undefined) {
      const dayOfMonth = nextOccurrenceDate.date();
      const ordinal = `${dayOfMonth}${getDaySuffix(dayOfMonth, true)}`;

      if (recurrence.daysToComplete === 0) {
        return formatResult(`${baseLabel} on the ${ordinal}, due same day`);
      }
      return formatResult(
        `${baseLabel} on the ${ordinal}, due ${recurrence.daysToComplete} day${recurrence.daysToComplete === 1 ? "" : "s"} later`,
      );
    }

    const dayOfMonth = nextOccurrenceDate.date();
    const ordinal = `${dayOfMonth}${getDaySuffix(dayOfMonth, true)}`;
    return formatResult(`${baseLabel} on the ${ordinal}`);
  }

  if (recurrence.frequency === "EVERY_3_MONTHS") {
    const prefix = hideRecurringPrefix ? "Every" : "Repeats every";
    if (
      isParent &&
      recurrence.daysToComplete &&
      recurrence.daysToComplete > 0
    ) {
      return `${prefix} 3 months, due ${recurrence.daysToComplete} days later`;
    }
    return `${prefix} 3 months`;
  }

  if (recurrence.frequency === "EVERY_6_MONTHS") {
    const prefix = hideRecurringPrefix ? "Every" : "Repeats every";
    if (
      isParent &&
      recurrence.daysToComplete &&
      recurrence.daysToComplete > 0
    ) {
      return `${prefix} 6 months, due ${recurrence.daysToComplete} days later`;
    }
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

    if (isParent && recurrence.daysToComplete !== undefined) {
      const dayOfMonth = nextOccurrenceDate.date();
      const ordinal = `${dayOfMonth}${getDaySuffix(dayOfMonth, true)}`;

      if (recurrence.daysToComplete === 0) {
        return formatResult(
          `${baseLabel} on ${monthName} ${ordinal}, due same day`,
        );
      }
      return formatResult(
        `${baseLabel} on ${monthName} ${ordinal}, due ${recurrence.daysToComplete} day${recurrence.daysToComplete === 1 ? "" : "s"} later`,
      );
    }

    const dayOfMonth = nextOccurrenceDate.date();
    const ordinal = `${dayOfMonth}${getDaySuffix(dayOfMonth, true)}`;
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
        } catch {
          return ` at ${dayjs(recurrence.timeOfDay, "HH:mm").format("h:mm A")}`;
        }
      })()
    : "";

  return formatResult(`${baseLabel}${timeLabel}`);
};
