import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import type { ColorPalette } from "shared/colors";
import { DueDateStatus } from "../types/DueDateStatus";

dayjs.extend(utc);
dayjs.extend(timezone);

export function getDueDateStatus(
  dueDateTime: string | null | undefined,
  Colors: ColorPalette,
  tz?: string,
): DueDateStatus | null {
  if (!dueDateTime) return null;

  const now = dayjs();
  const due = dayjs(dueDateTime);
  const tenantTz = tz || dayjs.tz.guess();
  const nowDay = now.tz(tenantTz).startOf("day");
  const dueDay = due.tz(tenantTz).startOf("day");
  const daysDiff = dueDay.diff(nowDay, "days");

  if (daysDiff < 0) {
    const daysOverdue = Math.abs(daysDiff);
    return {
      type: "OVERDUE",
      label: daysOverdue === 1 ? "Overdue" : `Overdue by ${daysOverdue} days`,
      daysUntilDue: -daysOverdue,
      color: {
        background: Colors.iconBg.red,
        text: Colors.red.medium,
      },
    };
  }

  const daysUntilDue = daysDiff;

  if (daysUntilDue === 0) {
    return {
      type: "DUE_TODAY",
      label: "Due Today",
      daysUntilDue,
      color: {
        background: Colors.iconBg.orange,
        text: Colors.orange.medium,
      },
    };
  }

  if (daysUntilDue === 1) {
    return {
      type: "DUE_TOMORROW",
      label: "Due Tomorrow",
      daysUntilDue,
      color: {
        background: Colors.iconBg.amber,
        text: Colors.yellow.medium,
      },
    };
  }

  if (daysUntilDue <= 7) {
    return {
      type: "DUE_SOON",
      label: `Due in ${daysUntilDue} days`,
      daysUntilDue,
      color: {
        background: Colors.iconBg.green,
        text: Colors.green.medium,
      },
    };
  }

  return {
    type: "DUE_LATER",
    label: `Due in ${daysUntilDue} days`,
    daysUntilDue,
    color: {
      background: Colors.iconBg.green,
      text: Colors.green.medium,
    },
  };
}

export function isOverdue(
  dueDate: string | null | undefined,
  tz?: string,
): boolean {
  if (!dueDate) return false;
  const tenantTz = tz || dayjs.tz.guess();
  const nowDay = dayjs().tz(tenantTz).startOf("day");
  const dueDay = dayjs(dueDate).tz(tenantTz).startOf("day");
  return dueDay.isBefore(nowDay);
}

export function isDueSoon(
  dueDate: string | null | undefined,
  tz?: string,
): boolean {
  if (!dueDate) return false;
  const tenantTz = tz || dayjs.tz.guess();
  const nowDay = dayjs().tz(tenantTz).startOf("day");
  const dueDay = dayjs(dueDate).tz(tenantTz).startOf("day");
  const daysUntilDue = dueDay.diff(nowDay, "days");
  return daysUntilDue >= 0 && daysUntilDue <= 7;
}

export function isDueToday(
  dueDate: string | null | undefined,
  tz?: string,
): boolean {
  if (!dueDate) return false;
  const tenantTz = tz || dayjs.tz.guess();
  const nowDay = dayjs().tz(tenantTz).startOf("day");
  const dueDay = dayjs(dueDate).tz(tenantTz).startOf("day");
  return dueDay.diff(nowDay, "days") === 0;
}
