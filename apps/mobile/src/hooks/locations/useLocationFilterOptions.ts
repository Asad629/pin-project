import { locationKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";
import { getLocationFilterOptions } from "src/services/locations";

function useLocationFilterOptions() {
  return useQuery({
    queryKey: locationKeys.mobile.filters(),
    queryFn: getLocationFilterOptions,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
}

export default useLocationFilterOptions;
