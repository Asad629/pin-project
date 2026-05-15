import type { DailySummaryData } from "@pin/contracts/analytics";
import { analyticsKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";
import { getDailySummary } from "services";

export default function useDailySummary(departmentIds?: string[]) {
  return useQuery<DailySummaryData | null>({
    queryKey: analyticsKeys.dailySummary(departmentIds),
    queryFn: () => getDailySummary(departmentIds),
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });
}
