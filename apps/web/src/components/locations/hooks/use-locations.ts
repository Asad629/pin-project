import { useAlert } from "@/hooks/use-alert";
import { api } from "@/lib/api";
import { useEntityDetails } from "@/lib/hooks/use-entity-details";
import {
  useDeleteMutation,
  useUpdateMutation,
} from "@/lib/hooks/use-entity-mutation";
import { usePaginatedSearch } from "@/lib/hooks/use-paginated-search";
import type { MediaOperation } from "@pin/contracts/common";
import type {
  EmergencyContact,
  Equipment,
  Location,
  LocationData,
  Pin,
} from "@pin/contracts/entities";
import type {
  CreateEmergencyContactRequest,
  UpdateEmergencyContactRequest,
  UpdateLocationRequest,
} from "@pin/contracts/locations";
import { locationKeys } from "@pin/query-keys";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

const PAGE_SIZE = 25;

interface LocationsResponse {
  data: Location[];
  meta?: { totalCount: number };
}

export interface LocationFilters {
  building?: string;
  levelId?: string;
}

export function useLocations(
  page: number = 0,
  searchQuery: string = "",
  filters: LocationFilters = {},
) {
  return useQuery({
    queryKey: locationKeys.list(page, searchQuery, filters),
    queryFn: async () => {
      if (searchQuery.trim()) {
        const offset = page * PAGE_SIZE;
        const response = await api.get<LocationsResponse>(
          `/locations/search?q=${encodeURIComponent(searchQuery)}&limit=${PAGE_SIZE}&offset=${offset}`,
        );
        return {
          data: response.data || [],
          meta: {
            totalCount: response.meta?.totalCount ?? response.data?.length ?? 0,
          },
        };
      } else {
        const offset = page * PAGE_SIZE;
        const params = new URLSearchParams({
          limit: String(PAGE_SIZE),
          offset: String(offset),
        });

        if (filters.building) {
          params.append("building", filters.building);
        }
        if (filters.levelId) {
          params.append("levelId", filters.levelId);
        }

        const response = await api.get<LocationsResponse>(
          `/locations?${params.toString()}`,
        );
        return response;
      }
    },
  });
}

export function useLocationsInfinite(
  filters: LocationFilters = {},
  searchQuery: string = "",
) {
  const trimmedQuery = searchQuery.trim();
  return useInfiniteQuery({
    queryKey: locationKeys.list("infinite", filters, trimmedQuery),
    queryFn: async ({ pageParam = 0 }) => {
      const params = new URLSearchParams({
        limit: String(PAGE_SIZE),
        offset: String(pageParam),
      });
      let endpoint: string;
      if (trimmedQuery) {
        params.append("q", trimmedQuery);
        endpoint = `/locations/search?${params.toString()}`;
      } else {
        if (filters.building) {
          params.append("building", filters.building);
        }
        if (filters.levelId) {
          params.append("levelId", filters.levelId);
        }
        endpoint = `/locations?${params.toString()}`;
      }
      const response = await api.get<LocationsResponse>(endpoint);
      return {
        data: response.data || [],
        meta: { totalCount: response.meta?.totalCount ?? 0 },
      };
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.data.length < PAGE_SIZE) return undefined;
      const loadedCount = allPages.reduce(
        (sum, page) => sum + page.data.length,
        0,
      );
      return loadedCount;
    },
  });
}

export function useSearchLocations(query: string) {
  return usePaginatedSearch<Location>(locationKeys.all(), "/locations", query);
}

interface LocationFilterOptions {
  buildings: string[];
  levels: string[];
}

export function useLocationFilterOptions() {
  return useQuery({
    queryKey: locationKeys.filters(),
    queryFn: async () => {
      const response = await api.get<{ data: LocationFilterOptions }>(
        "/locations/filters",
      );
      return response.data;
    },
  });
}

export function useSyncLocations() {
  const queryClient = useQueryClient();
  const { showAlert } = useAlert();

  return useMutation({
    mutationFn: async () => {
      await api.post("/locations/sync", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: locationKeys.all() });
      showAlert("Locations synced successfully", "default");
    },
    onError: (error: Error) => {
      showAlert(
        error.message || "An error occurred while syncing locations",
        "destructive",
      );
    },
  });
}

export function useLocationDetails(id: string) {
  return useEntityDetails<LocationData>(
    locationKeys.details(),
    "/locations",
    id,
  );
}

export function useLocationPins(
  locationId: string,
  completed?: boolean,
  page = 0,
  pageSize = 25,
) {
  const qs = new URLSearchParams({
    limit: String(pageSize),
    offset: String(page * pageSize),
  });
  if (completed !== undefined) qs.set("completed", String(completed));

  return useQuery({
    queryKey: locationKeys.pins(locationId, completed, page, pageSize),
    queryFn: () =>
      api.get<{ data: Pin[]; meta: { totalCount: number } }>(
        `/locations/${locationId}/pins?${qs.toString()}`,
      ),
    enabled: !!locationId,
  });
}

export function useUpdateLocation() {
  return useUpdateMutation<UpdateLocationRequest, LocationData>("/locations", {
    invalidateKeys: [locationKeys.all(), locationKeys.details()],
    extraInvalidateKeys: (variables) => [locationKeys.detail(variables.id)],
    entityName: "Location",
  });
}

export function useDeleteLocation() {
  return useDeleteMutation("/locations", {
    invalidateKeys: [locationKeys.all(), locationKeys.details()],
    entityName: "Location",
  });
}

type UpdateLocationMediaParams = MediaOperation & {
  locationId: string;
};

export function useUpdateLocationMedia() {
  const queryClient = useQueryClient();
  const { showAlert } = useAlert();

  return useMutation({
    mutationFn: async ({
      locationId,
      operation,
      mediaIds,
    }: UpdateLocationMediaParams) => {
      const response = await api.post<{ data: LocationData }>(
        `/locations/${locationId}/media`,
        {
          operation,
          mediaIds,
        },
      );
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: locationKeys.detail(variables.locationId),
      });
      queryClient.invalidateQueries({ queryKey: locationKeys.all() });
    },
    onError: (error: Error) => {
      showAlert(
        error.message || "An error occurred while updating location media",
        "destructive",
      );
    },
  });
}

export function useLocationEquipment(
  locationId: string,
  page = 0,
  pageSize = 25,
) {
  return useQuery({
    queryKey: locationKeys.equipment(locationId, page, pageSize),
    queryFn: () =>
      api.get<{ data: Equipment[]; meta: { totalCount: number } }>(
        `/locations/${locationId}/equipment?limit=${pageSize}&offset=${page * pageSize}`,
      ),
    enabled: !!locationId,
  });
}

export function useAddEmergencyContact() {
  const queryClient = useQueryClient();
  const { showAlert } = useAlert();

  return useMutation({
    mutationFn: async ({
      locationId,
      data,
    }: {
      locationId: string;
      data: CreateEmergencyContactRequest;
    }) => {
      const response = await api.post<{ data: EmergencyContact }>(
        `/locations/${locationId}/emergency-contacts`,
        data,
      );
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: locationKeys.detail(variables.locationId),
      });
      queryClient.invalidateQueries({ queryKey: locationKeys.all() });
    },
    onError: (error: Error) => {
      showAlert(
        error.message || "Failed to add emergency contact",
        "destructive",
      );
    },
  });
}

export function useUpdateEmergencyContact() {
  const queryClient = useQueryClient();
  const { showAlert } = useAlert();

  return useMutation({
    mutationFn: async ({
      locationId,
      contactId,
      data,
    }: {
      locationId: string;
      contactId: string;
      data: UpdateEmergencyContactRequest;
    }) => {
      const response = await api.put<{ data: EmergencyContact }>(
        `/locations/${locationId}/emergency-contacts/${contactId}`,
        data,
      );
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: locationKeys.detail(variables.locationId),
      });
      queryClient.invalidateQueries({ queryKey: locationKeys.all() });
    },
    onError: (error: Error) => {
      showAlert(
        error.message || "Failed to update emergency contact",
        "destructive",
      );
    },
  });
}

export function useDeleteEmergencyContact() {
  const queryClient = useQueryClient();
  const { showAlert } = useAlert();

  return useMutation({
    mutationFn: async ({
      locationId,
      contactId,
    }: {
      locationId: string;
      contactId: string;
    }) => {
      await api.delete(
        `/locations/${locationId}/emergency-contacts/${contactId}`,
      );
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: locationKeys.detail(variables.locationId),
      });
      queryClient.invalidateQueries({ queryKey: locationKeys.all() });
    },
    onError: (error: Error) => {
      showAlert(
        error.message || "Failed to delete emergency contact",
        "destructive",
      );
    },
  });
}
