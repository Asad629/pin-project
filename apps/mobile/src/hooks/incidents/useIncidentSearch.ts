import type { Incident } from "@pin/contracts/entities";
import { searchIncidents } from "src/services/incidents";
import type { DateRangeFilter } from "src/stores/filtersStore";
import usePaginatedSearch from "../shared/usePaginatedSearch";

interface SearchDateFilters {
  createdAfter?: string;
  createdBefore?: string;
}

const useIncidentSearch = (dateRange?: DateRangeFilter) => {
  const filters: SearchDateFilters | undefined =
    dateRange?.from || dateRange?.to
      ? {
          createdAfter: dateRange.from ?? undefined,
          createdBefore: dateRange.to ?? undefined,
        }
      : undefined;

  return usePaginatedSearch<Incident, SearchDateFilters>({
    queryKeyPrefix: "incident-search",
    searchFn: searchIncidents,
    filters,
    extraQueryKeys: [dateRange?.from, dateRange?.to],
  });
};

export default useIncidentSearch;
