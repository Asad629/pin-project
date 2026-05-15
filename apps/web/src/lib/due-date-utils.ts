import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);
dayjs.extend(timezone);

export function isPinOverdue(
  dueDateTime: string | null | undefined,
  isCompleted: boolean,
  tz?: string,
): boolean {
  if (!dueDateTime || isCompleted) return false;
  const tenantTz = tz || Intl.DateTimeFormat().resolvedOptions().timeZone;
  const nowDay = dayjs().tz(tenantTz).startOf("day");
  const dueDay = dayjs(dueDateTime).tz(tenantTz).startOf("day");
  return dueDay.isBefore(nowDay);
}

export type DueDateStatusType =
  | "OVERDUE"
  | "DUE_TODAY"
  | "DUE_TOMORROW"
  | "DUE_SOON"
  | "DUE_LATER";

export interface DueDateStatus {
  type: DueDateStatusType;
  label: string;
  daysUntilDue: number;
}

export function getDueDateStatus(
  dueDateTime: string | null | undefined,
  tz?: string,
): DueDateStatus | null {
  if (!dueDateTime) return null;

  const tenantTz = tz || Intl.DateTimeFormat().resolvedOptions().timeZone;
  const nowDay = dayjs().tz(tenantTz).startOf("day");
  const dueDay = dayjs(dueDateTime).tz(tenantTz).startOf("day");
  const daysDiff = dueDay.diff(nowDay, "days");

  if (daysDiff < 0) {
    const daysOverdue = Math.abs(daysDiff);
    return {
      type: "OVERDUE",
      label: daysOverdue === 1 ? "Overdue" : `Overdue by ${daysOverdue} days`,
      daysUntilDue: -daysOverdue,
    };
  }

  if (daysDiff === 0) {
    return { type: "DUE_TODAY", label: "Due Today", daysUntilDue: 0 };
  }

  if (daysDiff === 1) {
    return { type: "DUE_TOMORROW", label: "Due Tomorrow", daysUntilDue: 1 };
  }

  if (daysDiff <= 7) {
    return {
      type: "DUE_SOON",
      label: `Due in ${daysDiff} days`,
      daysUntilDue: daysDiff,
    };
  }

  return {
    type: "DUE_LATER",
    label: `Due in ${daysDiff} days`,
    daysUntilDue: daysDiff,
  };
}
