import type { LocationListQuery } from "@pin/contracts/locations";

export type LocationFiltersParams = Omit<LocationListQuery, "limit" | "offset">;
