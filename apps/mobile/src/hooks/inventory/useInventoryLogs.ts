import { inventoryKeys } from "@pin/query-keys";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { getInventoryLogs } from "src/services/inventory";

const LOGS_PER_PAGE = 20;

const useInventoryLogs = (inventoryId: string) => {
  const {
    data,
    isLoading,
    isFetching,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: inventoryKeys.logs(inventoryId),
    queryFn: ({ pageParam = 0 }) =>
      getInventoryLogs(inventoryId, {
        limit: LOGS_PER_PAGE,
        offset: pageParam,
      }),
    getNextPageParam: (lastPage, allPages) => {
      const loadedCount = allPages.reduce(
        (sum, page) => sum + page.data.length,
        0,
      );
      return loadedCount < lastPage.meta.totalCount ? loadedCount : undefined;
    },
    initialPageParam: 0,
    enabled: !!inventoryId,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    placeholderData: keepPreviousData,
  });

  const logs = useMemo(
    () => data?.pages.flatMap((page) => page.data) ?? [],
    [data?.pages],
  );
  const totalCount = data?.pages[0]?.meta.totalCount ?? 0;

  return {
    logs,
    totalCount,
    isLoading,
    isFetching,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  };
};

export default useInventoryLogs;
