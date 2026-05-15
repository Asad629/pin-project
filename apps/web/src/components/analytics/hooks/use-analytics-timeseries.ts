import { api } from "@/lib/api";
import type { AnalyticsPinType } from "@pin/contracts/analytics";
import { analyticsKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";

export interface TimeSeriesDataPoint {
  date: string;
  pinsCreated: number;
  pinsCompleted: number;
  avgCompletionTimeHours: number;
  overdueCount: number;
}

interface TimeSeriesResponse {
  daily: TimeSeriesDataPoint[];
}

interface UseAnalyticsTimeseriesParams {
  dateRange?: string;
  departmentIds?: string[];
  type?: AnalyticsPinType;
}

export function useAnalyticsTimeseries(
  params?: UseAnalyticsTimeseriesParams | undefined,
) {
  return useQuery<TimeSeriesResponse>({
    enabled: params !== undefined,
    queryKey: analyticsKeys.all(
      "timeseries",
      params?.dateRange,
      params?.departmentIds,
      params?.type,
    ),
    queryFn: async () => {
      const queryParams: Record<string, string> = {};

      if (params?.dateRange) {
        queryParams.dateRange = params.dateRange;
      }

      if (params?.departmentIds && params.departmentIds.length > 0) {
        queryParams.departmentIds = params.departmentIds.join(",");
      }

      if (params?.type) {
        queryParams.type = params.type;
      }

      const queryString = new URLSearchParams(queryParams).toString();
      const endpoint = `/analytics/timeseries${queryString ? `?${queryString}` : ""}`;

      const response = await api.get<{ data: TimeSeriesResponse }>(endpoint);
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
}
