import type { User } from "@pin/contracts/entities";

export const DND_DEFAULT_START = "22:00";
export const DND_DEFAULT_END = "07:00";
export const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

const WEEKDAYS = [1, 2, 3, 4, 5];
const WEEKENDS = [0, 6];

export function formatTime12h(hhMm: string): string {
  const [h, m] = hhMm.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${hour12}:${m.toString().padStart(2, "0")} ${period}`;
}

export function getDaySummary(days: number[]): string {
  const sorted = [...days].sort((a, b) => a - b);
  if (sorted.length === 7) return "Every day";
  if (sorted.length === 5 && WEEKDAYS.every((d) => sorted.includes(d)))
    return "Weekdays";
  if (sorted.length === 2 && WEEKENDS.every((d) => sorted.includes(d)))
    return "Weekends";
  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return sorted.map((d) => names[d]).join(", ");
}

export function formatDndTimeRange(
  start: string | null,
  end: string | null,
): string {
  return `${formatTime12h(start ?? DND_DEFAULT_START)} \u2013 ${formatTime12h(end ?? DND_DEFAULT_END)}`;
}

export function getDndStatus(
  user: Pick<User, "doNotDisturb" | "dndScheduleEnabled">,
): string | undefined {
  if (user.doNotDisturb) return "On";
  if (user.dndScheduleEnabled) return "Scheduled";
  return undefined;
}

export function getDndSummaryLines(
  user: Pick<
    User,
    | "doNotDisturb"
    | "dndScheduleEnabled"
    | "dndScheduleStart"
    | "dndScheduleEnd"
    | "dndScheduleDays"
  >,
): string[] {
  if (user.dndScheduleEnabled) {
    const time = formatDndTimeRange(user.dndScheduleStart, user.dndScheduleEnd);
    const days =
      user.dndScheduleDays?.length > 0
        ? getDaySummary(user.dndScheduleDays)
        : "";
    return days ? [days, time] : [time];
  }
  if (user.doNotDisturb) return ["Always on"];
  return [];
}

export function isDndActive(
  user: Pick<User, "doNotDisturb" | "dndScheduleEnabled">,
): boolean {
  return user.doNotDisturb || user.dndScheduleEnabled;
}

function isTimeInWindow(
  currentHHMM: string,
  start: string,
  end: string,
): boolean {
  if (start <= end) {
    return currentHHMM >= start && currentHHMM < end;
  }
  return currentHHMM >= start || currentHHMM < end;
}

export function isDndCurrentlyInEffect(
  user: Pick<
    User,
    | "doNotDisturb"
    | "dndScheduleEnabled"
    | "dndScheduleStart"
    | "dndScheduleEnd"
    | "dndScheduleDays"
  >,
): boolean {
  if (user.doNotDisturb && !user.dndScheduleEnabled) return true;
  if (!user.dndScheduleEnabled) return false;

  const now = new Date();
  const currentDay = now.getDay();
  const currentHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const start = user.dndScheduleStart ?? DND_DEFAULT_START;
  const end = user.dndScheduleEnd ?? DND_DEFAULT_END;

  const isOvernight = start > end;

  if (isOvernight && currentHHMM < end) {
    const previousDay = (currentDay + 6) % 7;
    return user.dndScheduleDays?.includes(previousDay) ?? false;
  }

  if (!user.dndScheduleDays?.includes(currentDay)) return false;
  return isTimeInWindow(currentHHMM, start, end);
}
