import type { DateRange, DateRangeOption } from "shared/types";

interface DateRangeResult {
  startDate: Date;
  endDate: Date;
}

export function getDateRangeFromOption(
  option: DateRangeOption,
): DateRangeResult {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const date = now.getDate();

  switch (option) {
    case "today":
      return {
        startDate: new Date(year, month, date),
        endDate: new Date(year, month, date, 23, 59, 59, 999),
      };

    case "last7days":
      return {
        startDate: new Date(year, month, date - 6),
        endDate: new Date(year, month, date, 23, 59, 59, 999),
      };

    case "last30days":
      return {
        startDate: new Date(year, month, date - 29),
        endDate: new Date(year, month, date, 23, 59, 59, 999),
      };

    default:
      return {
        startDate: new Date(year, month, date - 6),
        endDate: new Date(year, month, date, 23, 59, 59, 999),
      };
  }
}

export function formatDateRangeForAPI(
  dateRange: DateRange,
): string | undefined {
  if (
    dateRange.option === "custom" &&
    dateRange.startDate &&
    dateRange.endDate
  ) {
    const start = dateRange.startDate.toISOString();
    const end = dateRange.endDate.toISOString();
    return `${start},${end}`;
  }

  const { startDate, endDate } = getDateRangeFromOption(dateRange.option);
  return `${startDate.toISOString()},${endDate.toISOString()}`;
}
