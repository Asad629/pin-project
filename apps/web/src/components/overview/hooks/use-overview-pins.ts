import { api } from "@/lib/api";
import { useAuthStore } from "@/lib/stores";
import type { Pin, PinListResponse } from "@pin/contracts/entities";
import type { OwnershipCounts } from "@pin/contracts/pins";
import { pinKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";

const DEFAULT_COUNTS: OwnershipCounts = {
  assigned: 0,
  following: 0,
  created: 0,
  unassigned: 0,
  team: 0,
};

export function useOverviewPins() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { data, isLoading, refetch } = useQuery({
    queryKey: pinKeys.list({ ownership: "overview", limit: 0, offset: 0 }),
    queryFn: async () => {
      const response = await api.get<PinListResponse>(
        "/pins/list?ownership=overview&limit=0&offset=0",
      );
      return response;
    },
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    enabled: isAuthenticated,
  });

  const pins: Pin[] = (data?.data ?? []) as Pin[];
  const counts: OwnershipCounts = data?.meta?.counts ?? DEFAULT_COUNTS;

  return { pins, counts, isLoading, refetch };
}
