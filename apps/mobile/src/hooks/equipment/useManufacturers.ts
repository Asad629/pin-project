import type { PaginatedResponse } from "@pin/contracts/common";
import type { Manufacturer } from "@pin/contracts/entities";
import { equipmentKeys } from "@pin/query-keys";
import { getManufacturersPage } from "../../services/equipment";
import { useDebounce, usePaginatedList } from "../shared";

const PAGE_SIZE = 25;
const STALE_TIME = 5 * 60 * 1000;
const GC_TIME = 10 * 60 * 1000;

export const usePaginatedManufacturers = (searchQuery = "") => {
  const debouncedQuery = useDebounce(searchQuery, 300);
  const q = debouncedQuery.trim() || undefined;

  const result = usePaginatedList<
    Manufacturer,
    PaginatedResponse<Manufacturer>
  >({
    queryKey: equipmentKeys.mobile.manufacturers({ q }),
    fetchFn: ({ limit, offset }) => getManufacturersPage({ q, limit, offset }),
    extractItems: (response) => response.data ?? [],
    extractTotalCount: (response) => response.meta?.totalCount ?? 0,
    deduplicateKey: (item) => item.id,
    pageSize: PAGE_SIZE,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });

  return {
    data: result.items,
    totalCount: result.totalCount,
    isLoading: result.isLoading,
    isFetching: result.isFetching,
    refetch: result.refetch,
    fetchNextPage: result.fetchNextPage,
    hasNextPage: result.hasNextPage,
    isFetchingNextPage: result.isFetchingNextPage,
  };
};
