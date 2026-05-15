import type { RecurrenceFrequency } from "@pin/contracts/pins";

export interface BaseRecurrenceSettings {
  time: string;
  firstOccurrenceDate?: string | null;
  daysToComplete?: number;
  hourlyStartTime?: string;
  hourlyEndTime?: string;
  endDateTime: string | null;
  timezone: string;
}

export interface RecurrenceSettings extends BaseRecurrenceSettings {
  enabled: boolean;
  frequency: RecurrenceFrequency;
  day?: string;
}

export interface CloneRecurrenceSettings extends BaseRecurrenceSettings {
  frequency: RecurrenceFrequency;
}
