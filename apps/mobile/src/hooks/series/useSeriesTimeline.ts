import type { TimelineEntry } from "@pin/contracts/entities";
import { seriesKeys } from "@pin/query-keys";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { getRecurringTimeline } from "src/services/series";

interface UseSeriesTimelineOptions {
  frequency?: string[];
  departmentIds?: string[];
}

const useSeriesTimeline = (options: UseSeriesTimelineOptions = {}) => {
  const queryClient = useQueryClient();
  const { frequency, departmentIds } = options;
  const freqKey = frequency?.join(",") ?? null;
  const deptKey = departmentIds?.join(",") ?? null;

  const { data, isLoading, isFetching } = useQuery({
    queryKey: seriesKeys.mobile.timeline(freqKey, deptKey),
    queryFn: () =>
      getRecurringTimeline(
        frequency?.length ? frequency : undefined,
        departmentIds?.length ? departmentIds : undefined,
      ),
  });

  const timeline: TimelineEntry[] = data?.data ?? [];
  const totalCount = data?.meta.totalCount ?? 0;

  const refresh = useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: seriesKeys.mobile.timelines(),
    });
  }, [queryClient]);

  return {
    timeline,
    totalCount,
    isLoading,
    isFetching,
    refresh,
  };
};

export default useSeriesTimeline;
