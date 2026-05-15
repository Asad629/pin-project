import { formatHourAndMinute, formatMonthAndDay } from "shared/utils";

export const parseLogDate = (date: string | Date) => {
  if (!date) return "";
  const d = new Date(date as string);
  if (!isNaN(d.getTime())) {
    const datePart = formatMonthAndDay(d);
    const timePart = formatHourAndMinute(d);
    return datePart && timePart
      ? `${datePart}, ${timePart}`
      : datePart || timePart || "";
  }
  return "";
};
