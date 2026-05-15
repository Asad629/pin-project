export type DateRangeOption = "today" | "last7days" | "last30days" | "custom";

export interface DateRange {
  option: DateRangeOption;
  startDate?: Date;
  endDate?: Date;
}

export function formatDateRangeForAPI(
  dateRange: DateRange,
): string | undefined {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const date = now.getDate();

  let startDate: Date;
  let endDate: Date;

  if (
    dateRange.option === "custom" &&
    dateRange.startDate &&
    dateRange.endDate
  ) {
    startDate = dateRange.startDate;
    endDate = dateRange.endDate;
  } else if (dateRange.option === "today") {
    startDate = new Date(year, month, date, 0, 0, 0, 0);
    endDate = new Date(year, month, date, 23, 59, 59, 999);
  } else if (dateRange.option === "last30days") {
    startDate = new Date(year, month, date - 29);
    endDate = new Date(year, month, date, 23, 59, 59, 999);
  } else {
    // last7days
    startDate = new Date(year, month, date - 6);
    endDate = new Date(year, month, date, 23, 59, 59, 999);
  }

  return `${startDate.toISOString()},${endDate.toISOString()}`;
}

export function getTrendColor(change: number, metric: string) {
  if (change === 0) return "text-gray-500";

  // For completion rate, on-time rate, clearance rate, and positive metrics, up is good
  if (
    metric === "completionRate" ||
    metric === "totalPins" ||
    metric === "onTimeRate" ||
    metric === "clearanceRate" ||
    metric === "totalIncidents"
  ) {
    return change > 0 ? "text-green-600" : "text-red-600";
  }

  // For urgent, overdue, missed, time metrics, and incident response/resolution times, down is good
  return change < 0 ? "text-green-600" : "text-red-600";
}

export function formatDurationFromMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  if (minutes < 1440) {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  }
  const d = Math.floor(minutes / 1440);
  const remainingH = Math.floor((minutes % 1440) / 60);
  return remainingH > 0 ? `${d}d ${remainingH}h` : `${d}d`;
}

export function formatDurationFromHours(hours: number): string {
  return formatDurationFromMinutes(Math.round(hours * 60));
}

export function formatTrendChange(
  change: number,
  absoluteChange?: number,
  metric?: string,
) {
  const abs = Math.abs(change);
  const sign = change > 0 ? "+" : change < 0 ? "-" : "";

  if (metric === "completionRate" || metric === "onTimeRate") {
    return `${sign}${abs.toFixed(1)}%`;
  }

  if (absoluteChange !== undefined) {
    if (
      metric === "avgCompletionTimeHours" ||
      metric === "avgWorkDurationHours"
    ) {
      return `${sign}${formatDurationFromHours(Math.abs(absoluteChange))}`;
    }
    return `${sign}${absoluteChange}`;
  }

  return `${sign}${abs.toFixed(1)}%`;
}
