import { seriesService } from "@/lib/services/series";
import type { SeriesListFilters } from "@pin/contracts/entities";
import { seriesKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";

export function useSeriesList(filters: SeriesListFilters) {
  return useQuery({
    queryKey: seriesKeys.list(filters),
    queryFn: async () => {
      return seriesService.getSeriesList(filters);
    },
  });
}

export function useSearchSeries(
  search: string,
  page: number,
  pageSize: number,
) {
  return useQuery({
    queryKey: seriesKeys.search(search, page, pageSize),
    queryFn: async () => {
      return seriesService.getSeriesList({
        search,
        limit: pageSize,
        offset: page * pageSize,
      });
    },
    enabled: search.trim().length > 0,
  });
}
