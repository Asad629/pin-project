import { api } from "@/lib/api";
import type { Pin, PinRecurrenceData } from "@pin/contracts/entities";
import type { SeriesInstanceFilter } from "@pin/contracts/series";
import { pinKeys } from "@pin/query-keys";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";

const PAGE_SIZE = 25;

interface RecurringInstancesResponse {
  recurrence: PinRecurrenceData;
  basePin: Pin;
  occurrences: Pin[];
  projections?: Array<{ date: string; dueDate: string }>;
  counts: {
    active: number;
    overdue: number;
    completed: number;
    cancelled: number;
  };
  hasMore?: boolean;
}

export function useRecurringInstances(recurrenceId: string, isOpen: boolean) {
  const [selectedFilter, setSelectedFilter] =
    useState<SeriesInstanceFilter>("active");
  const queryClient = useQueryClient();

  useEffect(() => {
    if (isOpen) {
      queryClient.invalidateQueries({
        queryKey: pinKeys.recurringInstances(recurrenceId),
      });
    }
  }, [isOpen, recurrenceId, queryClient]);

  const query = useInfiniteQuery<RecurringInstancesResponse>({
    queryKey: pinKeys.recurringInstances(recurrenceId, selectedFilter),
    queryFn: async ({ pageParam = 0 }) => {
      const params = new URLSearchParams({
        filter: selectedFilter,
        limit: PAGE_SIZE.toString(),
        offset: String(pageParam),
      });
      const response = await api.get<{ data: RecurringInstancesResponse }>(
        `/series/${recurrenceId}/instances?${params.toString()}`,
      );
      return response.data;
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.hasMore) return undefined;
      if (selectedFilter === "scheduled") {
        const total = allPages.reduce(
          (sum, page) => sum + (page.projections?.length || 0),
          0,
        );
        return total;
      }
      const total = allPages.reduce(
        (sum, page) => sum + page.occurrences.length,
        0,
      );
      return total;
    },
    enabled: isOpen && !!recurrenceId,
    staleTime: 0,
    retry: 1,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });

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
    isLoading: query.isLoading,
    isFetchingNextPage: query.isFetchingNextPage,
    data: firstPage,
    selectedFilter,
    setSelectedFilter: (filter: SeriesInstanceFilter) => {
      setSelectedFilter(filter);
    },
    occurrences,
    projections,
    hasMore: query.hasNextPage ?? false,
    loadMore: () => {
      if (query.hasNextPage && !query.isFetchingNextPage) {
        query.fetchNextPage();
      }
    },
    error: query.error,
  };
}
