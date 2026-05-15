import type { PinRecurrence } from "@pin/database/generated/client";

export type RecurrenceFrequency = PinRecurrence["frequency"];

export interface RecurrenceConfig {
  enabled: boolean;
  frequency: RecurrenceFrequency;
  time: string;
  day?: string;
  firstOccurrenceDate?: string | null;
  daysToComplete?: number;
  hourlyStartTime?: string;
  hourlyEndTime?: string;
  endDateTime?: string | null;
  timezone?: string;
}

export interface SchedulingContext {
  daysToComplete: number;
  hourlyStartTime: string | null;
  hourlyEndTime: string | null;
}

export const toSchedulingContext = (recurrence: {
  daysToComplete?: number;
  hourlyStartTime?: string | null;
  hourlyEndTime?: string | null;
}): SchedulingContext => ({
  daysToComplete: recurrence.daysToComplete ?? 0,
  hourlyStartTime: recurrence.hourlyStartTime ?? null,
  hourlyEndTime: recurrence.hourlyEndTime ?? null,
});

export interface CloneSeriesParams {
  title: string;
  location?: {
    coordinates?: string;
    locationName?: string;
    mappedinLocationId?: string;
    levelId?: string;
    levelName?: string;
  } | null;
  equipmentId?: string | null;
  assignee?: {
    userId?: string;
    userName?: string;
    departmentId?: string;
    departmentName?: string;
  } | null;
  recurrence: {
    frequency: RecurrenceFrequency;
    time: string;
    firstOccurrenceDate?: string | null;
    daysToComplete?: number;
    hourlyStartTime?: string;
    hourlyEndTime?: string;
    endDateTime?: string | null;
    timezone?: string;
  };
  checklistItems?: string[];
}

export interface GetSeriesInstancesParams {
  recurrenceId: string;
  filter?: "active" | "scheduled" | "overdue" | "completed" | "cancelled";
  limit?: number;
  offset?: number;
}

export interface PinWithRecurrence {
  recurrence?: PinRecurrence | null;
}

export const CANCELLATION_MARKER = "Instance Cancelled";

export const cleanCancellationText = (
  description: string | null,
): string | null => {
  if (!description) return null;

  const cleaned = description
    .replace(/\n\nInstance Cancelled - Reason: .+$/, "")
    .replace(/\n\nInstance Cancelled$/, "")
    .replace(/^Instance Cancelled - Reason: .+$/, "")
    .replace(/^Instance Cancelled$/, "")
    .trim();

  return cleaned || null;
};

export const buildCancellationText = (reason?: string): string => {
  return reason
    ? `${CANCELLATION_MARKER} - Reason: ${reason}`
    : CANCELLATION_MARKER;
};
