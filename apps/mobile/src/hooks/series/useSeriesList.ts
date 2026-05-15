import type { SeriesListResponse } from "@pin/contracts/entities";
import { seriesKeys } from "@pin/query-keys";
import {
  keepPreviousData,
  useInfiniteQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { getRecurringSeries } from "src/services/series";

const ITEMS_PER_PAGE = 20;

const useSeriesList = (
  status?: string | null,
  frequency?: string | null,
  departmentIds?: string[],
) => {
  const queryClient = useQueryClient();
  const effectiveStatus = status ?? "active";
  const statusParam = [effectiveStatus];
  const frequencyParam = frequency ? [frequency] : undefined;
  const deptKey = departmentIds?.length ? departmentIds.join(",") : null;

  const {
    data: seriesData,
    isLoading,
    isFetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery<SeriesListResponse>({
    queryKey: seriesKeys.mobile.list(
      effectiveStatus,
      frequency ?? null,
      deptKey,
    ),
    queryFn: ({ pageParam = 0 }) =>
      getRecurringSeries(
        undefined,
        undefined,
        ITEMS_PER_PAGE,
        pageParam as number,
        statusParam,
        frequencyParam,
        departmentIds?.length ? departmentIds : undefined,
      ),
    initialPageParam: 0,
    getNextPageParam: (_lastPage, allPages) => {
      const loadedCount = allPages.reduce(
        (sum, page) => sum + page.data.length,
        0,
      );
      const total = allPages[0]?.meta.totalCount ?? 0;
      return loadedCount < total ? loadedCount : undefined;
    },
    placeholderData: keepPreviousData,
  });

  const allSeries = useMemo(() => {
    const items = seriesData?.pages.flatMap((page) => page.data) ?? [];
    const seen = new Set<string>();
    return items.filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  }, [seriesData?.pages]);

  const totalCount = seriesData?.pages[0]?.meta.totalCount ?? 0;

  const refresh = useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: seriesKeys.mobile.lists(),
    });
  }, [queryClient]);

  return {
    allSeries,
    totalCount,
    isLoading,
    isFetching,
    refresh,
    fetchNextPage,
    hasNextPage: hasNextPage ?? false,
    isFetchingNextPage,
  };
};

export default useSeriesList;
