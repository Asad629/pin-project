import type { LocationData } from "@pin/contracts/entities";
import { searchLocations } from "../../services/locations";
import usePaginatedSearch from "../shared/usePaginatedSearch";

const useLocationSearch = (initialQuery = "") =>
  usePaginatedSearch<LocationData>({
    queryKeyPrefix: "locations-search",
    searchFn: searchLocations,
    initialQuery,
  });

export default useLocationSearch;
