import type {
  Equipment,
  EquipmentFilters,
  EquipmentListResponse,
} from "@pin/contracts/entities";
import type { ConditionCounts } from "@pin/contracts/equipment";
import { equipmentKeys } from "@pin/query-keys";
import { getEquipmentList } from "src/services/equipment";
import usePaginatedList from "../shared/usePaginatedList";

const DEFAULT_COUNTS: ConditionCounts = {
  excellent: 0,
  good: 0,
  poor: 0,
  outOfService: 0,
  total: 0,
};

function useEquipmentList(filters: EquipmentFilters, enabled = true) {
  const result = usePaginatedList<
    Equipment,
    EquipmentListResponse,
    ConditionCounts
  >({
    queryKey: equipmentKeys.mobile.list(filters),
    fetchFn: (params) => getEquipmentList({ ...filters, ...params }),
    extractItems: (r) => r.data,
    extractTotalCount: (r) => r.meta.totalCount,
    extractCounts: (r) => r.meta.counts,
    enabled,
  });

  return {
    equipment: result.items,
    totalCount: result.totalCount,
    conditionCounts: result.counts ?? DEFAULT_COUNTS,
    isLoading: result.isLoading,
    isFetching: result.isFetching,
    refetch: result.refetch,
    fetchNextPage: result.fetchNextPage,
    hasNextPage: result.hasNextPage,
    isFetchingNextPage: result.isFetchingNextPage,
  };
}

export default useEquipmentList;
