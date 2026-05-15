import type { NearbyInventory } from "@pin/contracts/entities";
import { inventoryKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { getNearbyInventory } from "src/services/inventory";

const MAX_DISTANCE_METERS = 1609; // 1 mile

interface UseNearbyInventoryOptions {
  lat?: number;
  lon?: number;
  limit?: number;
  enabled?: boolean;
  filterByVenueBounds?: boolean;
}

const useNearbyInventory = (options?: UseNearbyInventoryOptions) => {
  const {
    lat,
    lon,
    limit = 10,
    enabled = true,
    filterByVenueBounds = false,
  } = options || {};

  const isValidCoords =
    lat !== undefined && lon !== undefined && !isNaN(lat) && !isNaN(lon);

  const { data, isLoading, isFetching, error, refetch } = useQuery<
    NearbyInventory[]
  >({
    queryKey: inventoryKeys.mobile.nearby(lat, lon, limit),
    queryFn: () => getNearbyInventory(lat!, lon!, limit),
    enabled: enabled && isValidCoords,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  const filteredData = useMemo(() => {
    if (!data || data.length === 0 || !filterByVenueBounds) return data || [];

    const closestInventory = data[0];
    const closestDistanceMeters = closestInventory.distance
      ? closestInventory.distance * 1000
      : null;

    if (
      closestDistanceMeters !== null &&
      closestDistanceMeters <= MAX_DISTANCE_METERS
    ) {
      return data;
    }

    return [];
  }, [data, filterByVenueBounds]);

  return {
    data: filteredData,
    isLoading,
    isFetching,
    error,
    refetch,
  };
};

export default useNearbyInventory;
