import { TZDate } from "@date-fns/tz";
import { getDay, getHours, getMinutes } from "date-fns";

interface DndFields {
  doNotDisturb: boolean;
  dndScheduleEnabled: boolean;
  dndScheduleStart: string | null;
  dndScheduleEnd: string | null;
  dndScheduleDays: number[];
}

export const dndUserSelect = {
  doNotDisturb: true,
  dndScheduleEnabled: true,
  dndScheduleStart: true,
  dndScheduleEnd: true,
  dndScheduleDays: true,
} as const;

function parseHHmm(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function isUserInDnd(user: DndFields, timezone: string): boolean {
  if (!user.doNotDisturb) return false;

  const hasSchedule =
    user.dndScheduleEnabled &&
    user.dndScheduleStart &&
    user.dndScheduleEnd &&
    user.dndScheduleDays.length > 0;

  if (!hasSchedule) return true;

  const now = new TZDate(new Date(), timezone);
  const currentDay = getDay(now);
  const currentMinutes = getHours(now) * 60 + getMinutes(now);

  const startMinutes = parseHHmm(user.dndScheduleStart!);
  const endMinutes = parseHHmm(user.dndScheduleEnd!);

  if (startMinutes <= endMinutes) {
    return (
      user.dndScheduleDays.includes(currentDay) &&
      currentMinutes >= startMinutes &&
      currentMinutes < endMinutes
    );
  }

  if (currentMinutes >= startMinutes) {
    return user.dndScheduleDays.includes(currentDay);
  }

  if (currentMinutes < endMinutes) {
    const yesterday = (currentDay + 6) % 7;
    return user.dndScheduleDays.includes(yesterday);
  }

  return false;
}
