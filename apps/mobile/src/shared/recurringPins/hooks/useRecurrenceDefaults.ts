import dayjs from "dayjs";
import { useEffect } from "react";
import { isValidFrequency } from "../constants";
import type { RecurrenceSettings } from "../types";

interface RecurrenceDefaultsOptions {
  recurrence: RecurrenceSettings;
  setRecurrence: (updates: Partial<RecurrenceSettings>) => void;
  timePickerValue: Date;
  setTimeValidationError: (error: string | null) => void;
}

const useRecurrenceDefaults = ({
  recurrence,
  setRecurrence,
  timePickerValue,
  setTimeValidationError,
}: RecurrenceDefaultsOptions) => {
  const { enabled, frequency, firstOccurrenceDate, time } = recurrence;
  const isValid = isValidFrequency(frequency);
  const isDailyRecurrence = enabled && frequency === "DAILY";

  useEffect(() => {
    if (enabled && isValid && !firstOccurrenceDate) {
      if (frequency === "DAILY") {
        const now = dayjs();
        const currentHour = now.hour();
        const [timeHour] = time.split(":");
        let firstOccurrence = now.startOf("day");
        if (timeHour === "00" && currentHour === 23) {
          firstOccurrence = firstOccurrence.add(1, "day");
        }
        setRecurrence({ firstOccurrenceDate: firstOccurrence.toISOString() });
      } else {
        setRecurrence({
          firstOccurrenceDate: dayjs().startOf("day").toISOString(),
        });
      }
    }
  }, [enabled, isValid, frequency, firstOccurrenceDate, time, setRecurrence]);

  useEffect(() => {
    if (isDailyRecurrence && firstOccurrenceDate) {
      const firstOccurrence = dayjs(firstOccurrenceDate).startOf("day");
      const today = dayjs().startOf("day");

      if (firstOccurrence.isSame(today, "day")) {
        const selectedTime = dayjs(timePickerValue);
        const now = dayjs();

        if (selectedTime.isBefore(now)) {
          setTimeValidationError("Please select a future time");
        } else {
          setTimeValidationError(null);
        }
      } else {
        setTimeValidationError(null);
      }
    } else {
      setTimeValidationError(null);
    }
  }, [
    firstOccurrenceDate,
    isDailyRecurrence,
    timePickerValue,
    setTimeValidationError,
  ]);
};

export default useRecurrenceDefaults;
