import { api } from "@/lib/api";
import type {
  FeedItem,
  MapPinListResponse,
  PaginatedPinFilters,
  PinFilters,
  PinListResponse,
} from "@pin/contracts/entities";
import { pinKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";

function buildFilterParams(
  filters: PinFilters | PaginatedPinFilters,
): URLSearchParams {
  const params = new URLSearchParams();

  params.set("ownership", filters.ownership);

  if (filters.departmentIds?.length && filters.ownership !== "following") {
    params.set("departmentIds", filters.departmentIds.join(","));
  }
  if (filters.status) params.set("status", filters.status);
  if (filters.priority) params.set("priority", filters.priority);
  if (filters.isPrivate) params.set("isPrivate", "true");
  if (filters.isRecurring) params.set("isRecurring", "true");
  if (filters.isOneTime) params.set("isOneTime", "true");
  if (filters.recurrenceFrequency)
    params.set("recurrenceFrequency", filters.recurrenceFrequency);
  if (filters.isPaused) params.set("isPaused", "true");
  if (filters.isCreated) params.set("isCreated", "true");
  if (filters.isCompleted) params.set("isCompleted", "true");
  if (filters.showGroups) params.set("showGroups", "true");
  if (filters.groupsOnly) params.set("groupsOnly", "true");
  if (filters.levelId) params.set("levelId", filters.levelId);
  if (filters.createdAfter) params.set("createdAfter", filters.createdAfter);
  if (filters.createdBefore) params.set("createdBefore", filters.createdBefore);

  if ("limit" in filters && filters.limit !== undefined) {
    params.set("limit", String(filters.limit));
  }
  if ("offset" in filters && filters.offset !== undefined) {
    params.set("offset", String(filters.offset));
  }

  return params;
}

export function usePins(filters?: Partial<PaginatedPinFilters>) {
  const effectiveFilters: PaginatedPinFilters = {
    ownership: filters?.ownership ?? "team",
    ...filters,
  };

  return useQuery({
    queryKey: pinKeys.list(effectiveFilters),
    queryFn: async () => {
      const params = buildFilterParams(effectiveFilters);
      const response = await api.get<PinListResponse>(
        `/pins/list?${params.toString()}`,
      );
      return response;
    },
  });
}

export function useSearchPins(
  query: string,
  filters?: Partial<PinFilters>,
  page: number = 0,
  pageSize: number = 20,
) {
  return useQuery({
    queryKey: pinKeys.search(query, filters, page, pageSize),
    queryFn: async () => {
      if (!query.trim()) {
        return { data: [] as FeedItem[], meta: { totalCount: 0 } };
      }
      const params = buildFilterParams({
        ownership: "team",
        ...filters,
        limit: pageSize,
        offset: page * pageSize,
      });
      params.set("q", query.trim());

      return api.get<{ data: FeedItem[]; meta: { totalCount: number } }>(
        `/pins/search?${params.toString()}`,
      );
    },
    enabled: query.trim().length > 0,
  });
}

export function useMapPins(filters: PinFilters) {
  return useQuery({
    queryKey: pinKeys.map(filters),
    queryFn: async () => {
      const params = buildFilterParams(filters);
      const response = await api.get<MapPinListResponse>(
        `/pins/map?${params.toString()}`,
      );
      return response;
    },
    enabled: !!filters.levelId,
  });
}
