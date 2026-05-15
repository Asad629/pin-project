import { api } from "@/lib/api";
import type { DailySummaryData } from "@pin/contracts/analytics";
import { analyticsKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";

export function useDailySummary(departmentIds: string[] | undefined) {
  const params = new URLSearchParams();
  if (departmentIds?.length) {
    params.set("departmentIds", departmentIds.join(","));
  }
  const qs = params.toString();

  return useQuery({
    queryKey: analyticsKeys.dailySummary(departmentIds),
    queryFn: async () => {
      const response = await api.get<{ data: DailySummaryData | null }>(
        `/analytics/daily-summary${qs ? `?${qs}` : ""}`,
      );
      return response.data ?? null;
    },
    staleTime: 30 * 60 * 1000,
  });
}
