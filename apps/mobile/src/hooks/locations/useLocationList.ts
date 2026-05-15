import type { PaginatedResponse } from "@pin/contracts/common";
import type { LocationData } from "@pin/contracts/entities";
import { locationKeys } from "@pin/query-keys";
import { getLocations } from "../../services/locations";
import usePaginatedList from "../shared/usePaginatedList";

const useLocationList = () => {
  const result = usePaginatedList<
    LocationData,
    PaginatedResponse<LocationData>
  >({
    queryKey: locationKeys.mobile.list(),
    fetchFn: (params) => getLocations(params),
    extractItems: (r) => r.data,
    extractTotalCount: (r) => r.meta.totalCount,
  });

  return {
    locations: result.items,
    totalCount: result.totalCount,
    isLoading: result.isLoading,
    isFetching: result.isFetching,
    refetch: result.refetch,
    fetchNextPage: result.fetchNextPage,
    hasNextPage: result.hasNextPage,
    isFetchingNextPage: result.isFetchingNextPage,
  };
};

export default useLocationList;
