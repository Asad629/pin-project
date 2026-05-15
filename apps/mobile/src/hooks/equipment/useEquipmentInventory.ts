import { equipmentKeys } from "@pin/query-keys";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { getEquipmentInventory } from "../../services/equipment";

const INVENTORY_PER_PAGE = 20;

const useEquipmentInventory = (equipmentId: string) => {
  const {
    data,
    isLoading,
    isFetching,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: equipmentKeys.inventory(equipmentId),
    queryFn: ({ pageParam = 0 }) =>
      getEquipmentInventory(equipmentId, {
        limit: INVENTORY_PER_PAGE,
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
    enabled: !!equipmentId,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    placeholderData: keepPreviousData,
  });

  const inventory = useMemo(
    () => data?.pages.flatMap((page) => page.data) ?? [],
    [data?.pages],
  );
  const totalCount = data?.pages[0]?.meta.totalCount ?? 0;

  return {
    inventory,
    totalCount,
    isLoading,
    isFetching,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  };
};

export default useEquipmentInventory;
