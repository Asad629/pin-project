import { api } from "@/lib/api";
import type {
  AnalyticsData,
  AnalyticsPinType,
  RecurringAnalyticsData,
} from "@pin/contracts/analytics";
import { analyticsKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";

interface UseAnalyticsParams {
  dateRange?: string;
  departmentIds?: string[];
  type?: AnalyticsPinType;
}

export function useAnalytics(params?: UseAnalyticsParams | undefined) {
  return useQuery<AnalyticsData | RecurringAnalyticsData>({
    queryKey: analyticsKeys.all(
      params?.dateRange,
      params?.departmentIds,
      params?.type,
    ),
    enabled: params !== undefined,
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
      const endpoint = `/analytics${queryString ? `?${queryString}` : ""}`;

      const response = await api.get<{
        data: AnalyticsData | RecurringAnalyticsData;
      }>(endpoint);
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
}
