import type {
  Incident,
  IncidentFilters,
  IncidentListResponse,
} from "@pin/contracts/entities";
import { incidentKeys } from "@pin/query-keys";
import { getListIncidents } from "src/services/incidents";
import usePaginatedList from "../shared/usePaginatedList";

function useIncidentList(filters: IncidentFilters, enabled = true) {
  const result = usePaginatedList<Incident, IncidentListResponse>({
    queryKey: incidentKeys.list(filters),
    fetchFn: (params) => getListIncidents({ ...filters, ...params }),
    extractItems: (r) => r.data,
    extractTotalCount: (r) => r.meta.totalCount,
    deduplicateKey: (item) => item.id,
    enabled,
  });

  return {
    incidents: result.items,
    totalCount: result.totalCount,
    isLoading: result.isLoading,
    isFetching: result.isFetching,
    refetch: result.refetch,
    fetchNextPage: result.fetchNextPage,
    hasNextPage: result.hasNextPage,
    isFetchingNextPage: result.isFetchingNextPage,
  };
}

export default useIncidentList;
