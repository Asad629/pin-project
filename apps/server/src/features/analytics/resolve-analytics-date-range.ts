import { ANALYTICS_MAX_DATE_RANGE_DAYS } from "@pin/contracts/analytics";
import { subDays } from "date-fns";

/** Defaults missing ranges to the maximum allowed window (90 days). */
export function resolveAnalyticsDateRange(dateRange?: string): string {
  if (dateRange) {
    return dateRange;
  }

  const end = new Date();
  const start = subDays(end, ANALYTICS_MAX_DATE_RANGE_DAYS - 1);
  return `${start.toISOString()},${end.toISOString()}`;
}
