import type {
  AnalyticsData,
  AnalyticsPinType,
  RecurringAnalyticsData,
} from "@pin/contracts/analytics";
import type { Department } from "@pin/contracts/entities";
import { analyticsKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";
import { getAnalytics } from "services";
import type { DateRange } from "shared/types";
import { formatDateRangeForAPI } from "shared/utils/dateRangeUtils";

interface AnalyticsFilters {
  dateRange?: DateRange;
  departments?: Department[];
  type?: AnalyticsPinType;
}

const useAnalytics = (filters: AnalyticsFilters) => {
  const dateRangeParam = filters.dateRange
    ? formatDateRangeForAPI(filters.dateRange)
    : undefined;
  const departmentIdsParam = filters.departments?.map((dept) => dept.id);

  return useQuery<AnalyticsData | RecurringAnalyticsData>({
    queryKey: analyticsKeys.all(
      dateRangeParam,
      departmentIdsParam,
      filters.type,
    ),
    queryFn: () =>
      getAnalytics({
        dateRange: dateRangeParam,
        departmentIds: departmentIdsParam,
        type: filters.type,
      }),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

export default useAnalytics;
