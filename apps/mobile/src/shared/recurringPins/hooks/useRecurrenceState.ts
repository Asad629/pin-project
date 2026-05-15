import { useMemo } from "react";
import { isValidFrequency } from "../constants";
import type { RecurrenceSettings } from "../types";
import { getFrequencyFlags } from "../utils/helpers";

interface RecurrenceStateOptions {
  recurrence: RecurrenceSettings;
  dueDateTime: { datetime: string } | null;
}

interface RecurrenceState {
  isAnyStandardRecurrence: boolean;
  isHourlyRecurrence: boolean;
  isDailyRecurrence: boolean;
  isWeeklyRecurrence: boolean;
  isMonthlyRecurrence: boolean;
  isBiweeklyRecurrence: boolean;
  isEvery3MonthsRecurrence: boolean;
  isEvery6MonthsRecurrence: boolean;
  isYearlyRecurrence: boolean;
  isLongFrequency: boolean;
  isRecurringWithoutDueDate: boolean;
  isMissingFirstOccurrence: boolean;
}

const useRecurrenceState = ({
  recurrence,
  dueDateTime,
}: RecurrenceStateOptions): RecurrenceState => {
  return useMemo(() => {
    const { enabled, frequency } = recurrence;
    const valid = isValidFrequency(frequency);
    const flags = getFrequencyFlags(frequency);

    const isAnyStandardRecurrence = enabled && valid;
    const isHourlyRecurrence = enabled && flags.isHourly;
    const isDailyRecurrence = enabled && flags.isDaily;
    const isWeeklyRecurrence = enabled && flags.isWeekly;
    const isMonthlyRecurrence = enabled && flags.isMonthly;
    const isBiweeklyRecurrence = enabled && flags.isBiweekly;
    const isEvery3MonthsRecurrence = enabled && flags.isEvery3Months;
    const isEvery6MonthsRecurrence = enabled && flags.isEvery6Months;
    const isYearlyRecurrence = enabled && flags.isYearly;
    const isLongFrequency = enabled && flags.isLongFrequency;

    const isMissingFirstOccurrence =
      enabled && valid && !recurrence.firstOccurrenceDate;

    const isRecurringWithoutDueDate =
      enabled && !isAnyStandardRecurrence && !dueDateTime?.datetime;

    return {
      isAnyStandardRecurrence,
      isHourlyRecurrence,
      isDailyRecurrence,
      isWeeklyRecurrence,
      isMonthlyRecurrence,
      isBiweeklyRecurrence,
      isEvery3MonthsRecurrence,
      isEvery6MonthsRecurrence,
      isYearlyRecurrence,
      isLongFrequency,
      isRecurringWithoutDueDate,
      isMissingFirstOccurrence,
    };
  }, [recurrence, dueDateTime]);
};

export default useRecurrenceState;
