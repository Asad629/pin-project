import type {
  MapPinListResponse,
  Pin,
  PinFilters,
} from "@pin/contracts/entities";
import type { OwnershipCounts } from "@pin/contracts/pins";
import { pinKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";
import { getMapPins } from "src/services/pins";

const DEFAULT_COUNTS: OwnershipCounts = {
  assigned: 0,
  following: 0,
  created: 0,
  unassigned: 0,
  team: 0,
};

interface UseMapPinsReturn {
  pins: Pin[];
  totalCount: number;
  ownershipCounts: OwnershipCounts;
  isLoading: boolean;
  isFetching: boolean;
  refetch: () => Promise<any>;
  error: Error | null;
}

function useMapPins(
  filters: PinFilters,
  enabled: boolean = true,
): UseMapPinsReturn {
  const queryKey = pinKeys.map(filters);

  const { data, isLoading, isFetching, refetch, error } =
    useQuery<MapPinListResponse>({
      queryKey,
      queryFn: () => getMapPins(filters),
      enabled: enabled && !!filters.levelId,
      staleTime: 2 * 60 * 1000, // 2 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
    });

  return {
    pins: data?.data ?? [],
    totalCount: data?.meta.totalCount ?? 0,
    ownershipCounts: data?.meta?.counts ?? DEFAULT_COUNTS,
    isLoading,
    isFetching,
    refetch,
    error: error as Error | null,
  };
}

export default useMapPins;
