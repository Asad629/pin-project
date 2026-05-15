import type {
  Incident,
  IncidentFilters,
  IncidentListResponse,
} from "@pin/contracts/entities";
import { useQuery } from "@tanstack/react-query";
import { getMapIncidents } from "src/services/incidents";

interface UseMapIncidentsReturn {
  incidents: Incident[];
  totalCount: number;
  isLoading: boolean;
  isFetching: boolean;
  refetch: () => Promise<any>;
  error: Error | null;
}

function useMapIncidents(
  filters: IncidentFilters,
  enabled: boolean = true,
): UseMapIncidentsReturn {
  const queryKey = ["map-incidents", filters];

  const { data, isLoading, isFetching, refetch, error } =
    useQuery<IncidentListResponse>({
      queryKey,
      queryFn: () => getMapIncidents(filters),
      enabled: enabled && !!filters.levelId,
      staleTime: 2 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
    });

  return {
    incidents: data?.data ?? [],
    totalCount: data?.meta.totalCount ?? 0,
    isLoading,
    isFetching,
    refetch,
    error: error as Error | null,
  };
}

export default useMapIncidents;
