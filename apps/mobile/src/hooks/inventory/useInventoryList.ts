import type {
  Inventory,
  InventoryFilters,
  InventoryListResponse,
} from "@pin/contracts/entities";
import { inventoryKeys } from "@pin/query-keys";
import { getInventoryList } from "src/services/inventory";
import usePaginatedList from "../shared/usePaginatedList";

function useInventoryList(filters: InventoryFilters, enabled = true) {
  const result = usePaginatedList<Inventory, InventoryListResponse>({
    queryKey: inventoryKeys.mobile.list(filters),
    fetchFn: (params) => getInventoryList({ ...filters, ...params }),
    extractItems: (r) => r.data,
    extractTotalCount: (r) => r.meta.totalCount,
    enabled,
  });

  return {
    inventory: result.items,
    totalCount: result.totalCount,
    isLoading: result.isLoading,
    isFetching: result.isFetching,
    refetch: result.refetch,
    fetchNextPage: result.fetchNextPage,
    hasNextPage: result.hasNextPage,
    isFetchingNextPage: result.isFetchingNextPage,
  };
}

export default useInventoryList;
