import type { PinRecurrenceData } from "@pin/contracts/entities";

type RecurrenceScheduleData = Pick<
  PinRecurrenceData,
  | "id"
  | "frequency"
  | "nextOccurrence"
  | "daysToComplete"
  | "active"
  | "pausedAt"
  | "endDateTime"
> & { timeOfDay?: string; occurrenceCount?: number };

export type { RecurrenceScheduleData };
