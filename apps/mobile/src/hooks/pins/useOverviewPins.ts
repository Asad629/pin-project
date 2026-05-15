import type { PaginatedPinFilters, Pin } from "@pin/contracts/entities";
import type { OwnershipCounts } from "@pin/contracts/pins";
import { pinKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";
import { getListPins } from "src/services/pins";

const OVERVIEW_FILTERS: PaginatedPinFilters = {
  ownership: "overview",
  limit: 0,
  offset: 0,
};

const DEFAULT_COUNTS: OwnershipCounts = {
  assigned: 0,
  following: 0,
  created: 0,
  unassigned: 0,
  team: 0,
};

export default function useOverviewPins() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: pinKeys.list(OVERVIEW_FILTERS),
    queryFn: () => getListPins(OVERVIEW_FILTERS),
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  // When showGroups is not set, API returns Pin[] directly
  const pins: Pin[] = (data?.data ?? []) as Pin[];
  const counts: OwnershipCounts = data?.meta?.counts ?? DEFAULT_COUNTS;

  return { pins, counts, isLoading, refetch };
}
