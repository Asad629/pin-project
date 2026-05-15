import type {
  Inventory,
  InventoryFilters,
  InventoryListResponse,
} from "@pin/contracts/entities";
import { inventoryKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";
import { getInventoryMap } from "src/services/inventory";

interface UseInventoryMapReturn {
  inventory: Inventory[];
  totalCount: number;
  isLoading: boolean;
  isFetching: boolean;
  refetch: () => Promise<any>;
  error: Error | null;
}

function useInventoryMap(
  filters: InventoryFilters,
  enabled: boolean = true,
): UseInventoryMapReturn {
  const queryKey = inventoryKeys.mobile.map(filters);

  const { data, isLoading, isFetching, refetch, error } =
    useQuery<InventoryListResponse>({
      queryKey,
      queryFn: () => getInventoryMap(filters),
      enabled: enabled && !!filters.levelId,
      staleTime: 2 * 60 * 1000, // 2 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
    });

  return {
    inventory: data?.data ?? [],
    totalCount: data?.meta.totalCount ?? 0,
    isLoading,
    isFetching,
    refetch,
    error: error as Error | null,
  };
}

export default useInventoryMap;
