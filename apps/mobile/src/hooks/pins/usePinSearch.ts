import type { FeedItem } from "@pin/contracts/entities";
import { searchPins } from "services";
import type { DateRangeFilter } from "src/stores/filtersStore";
import usePaginatedSearch from "../shared/usePaginatedSearch";

interface SearchDateFilters {
  createdAfter?: string;
  createdBefore?: string;
}

const usePinSearch = (dateRange?: DateRangeFilter) => {
  const filters: SearchDateFilters | undefined =
    dateRange?.from || dateRange?.to
      ? {
          createdAfter: dateRange.from ?? undefined,
          createdBefore: dateRange.to ?? undefined,
        }
      : undefined;

  return usePaginatedSearch<FeedItem, SearchDateFilters>({
    queryKeyPrefix: "global-search",
    searchFn: searchPins,
    filters,
    extraQueryKeys: [dateRange?.from, dateRange?.to],
  });
};

export default usePinSearch;
