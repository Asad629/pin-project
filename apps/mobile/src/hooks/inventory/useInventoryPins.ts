import { inventoryKeys } from "@pin/query-keys";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { getInventoryPins } from "src/services/inventory";

const PINS_PER_PAGE = 20;

const useInventoryPins = (inventoryId: string) => {
  const {
    data,
    isLoading,
    isFetching,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: inventoryKeys.mobile.pins(inventoryId),
    queryFn: ({ pageParam = 0 }) =>
      getInventoryPins(inventoryId, {
        limit: PINS_PER_PAGE,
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

  const pins = useMemo(
    () => data?.pages.flatMap((page) => page.data) ?? [],
    [data?.pages],
  );
  const totalCount = data?.pages[0]?.meta.totalCount ?? 0;

  return {
    pins,
    totalCount,
    isLoading,
    isFetching,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  };
};

export default useInventoryPins;
