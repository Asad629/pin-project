import type { SeriesInstanceFilter } from "@pin/contracts/series";
import { seriesKeys } from "@pin/query-keys";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";

import type { SeriesInstancesResponse } from "@pin/contracts/entities";
import { getSeriesInstances } from "services/series";
import { toast } from "sonner-native";

const PAGE_SIZE = 20;

const useSeriesInstances = (recurrenceId: string) => {
  const [selectedFilter, setSelectedFilter] =
    useState<SeriesInstanceFilter>("active");

  const query = useInfiniteQuery<SeriesInstancesResponse>({
    queryKey: seriesKeys.mobile.instances(recurrenceId, selectedFilter),
    queryFn: ({ pageParam = 0 }) =>
      getSeriesInstances(
        recurrenceId,
        selectedFilter,
        PAGE_SIZE,
        pageParam as number,
      ),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.hasMore) return undefined;
      if (selectedFilter === "scheduled") {
        return allPages.reduce(
          (sum, page) => sum + (page.projections?.length || 0),
          0,
        );
      }
      return allPages.reduce((sum, page) => sum + page.occurrences.length, 0);
    },
    enabled: !!recurrenceId,
    staleTime: 2 * 60 * 1000,
    retry: 1,
  });

  useEffect(() => {
    if (query.error) {
      toast.error("Failed to load instances. Please try again.");
    }
  }, [query.error]);

  const occurrences = useMemo(
    () => query.data?.pages.flatMap((p) => p.occurrences) || [],
    [query.data],
  );

  const projections = useMemo(
    () => query.data?.pages.flatMap((p) => p.projections || []) || [],
    [query.data],
  );

  const firstPage = query.data?.pages[0];

  return {
    listLoading: query.isLoading,
    isFetchingNextPage: query.isFetchingNextPage,
    data: firstPage,
    selectedFilter,
    setSelectedFilter: (filter: SeriesInstanceFilter) => {
      setSelectedFilter(filter);
    },
    occurrences,
    projections,
    counts: firstPage?.counts || {
      active: 0,
      overdue: 0,
      completed: 0,
      cancelled: 0,
    },
    hasMore: query.hasNextPage ?? false,
    loadMore: () => {
      if (query.hasNextPage && !query.isFetchingNextPage) {
        query.fetchNextPage();
      }
    },
  };
};

export default useSeriesInstances;
