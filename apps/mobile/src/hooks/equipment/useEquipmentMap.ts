import type {
  Equipment,
  EquipmentFilters,
  EquipmentListResponse,
} from "@pin/contracts/entities";
import type { ConditionCounts } from "@pin/contracts/equipment";
import { equipmentKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";
import { getEquipmentMap } from "src/services/equipment";

const DEFAULT_COUNTS: ConditionCounts = {
  excellent: 0,
  good: 0,
  poor: 0,
  outOfService: 0,
  total: 0,
};

interface UseEquipmentMapReturn {
  equipment: Equipment[];
  totalCount: number;
  conditionCounts: ConditionCounts;
  isLoading: boolean;
  isFetching: boolean;
  refetch: () => Promise<any>;
  error: Error | null;
}

function useEquipmentMap(
  filters: EquipmentFilters,
  enabled: boolean = true,
): UseEquipmentMapReturn {
  const queryKey = equipmentKeys.mobile.map(filters);

  const { data, isLoading, isFetching, refetch, error } =
    useQuery<EquipmentListResponse>({
      queryKey,
      queryFn: () => getEquipmentMap(filters),
      enabled: enabled && !!filters.levelId,
      staleTime: 2 * 60 * 1000, // 2 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
    });

  return {
    equipment: data?.data ?? [],
    totalCount: data?.meta.totalCount ?? 0,
    conditionCounts: data?.meta.counts ?? DEFAULT_COUNTS,
    isLoading,
    isFetching,
    refetch,
    error: error as Error | null,
  };
}

export default useEquipmentMap;
