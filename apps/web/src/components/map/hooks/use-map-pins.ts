import { api } from "@/lib/api";
import type { MapPinListResponse, PinFilters } from "@pin/contracts/entities";
import { pinKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";

function buildFilterParams(filters: PinFilters): URLSearchParams {
  const params = new URLSearchParams();

  params.set("ownership", filters.ownership);

  if (filters.departmentIds?.length) {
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
  if (filters.levelId) params.set("levelId", filters.levelId);

  return params;
}

export function useMapPins(filters?: Partial<PinFilters>) {
  const effectiveFilters: PinFilters = {
    ownership: filters?.ownership ?? "team",
    ...filters,
  };

  return useQuery({
    queryKey: pinKeys.map(effectiveFilters),
    queryFn: async () => {
      const params = buildFilterParams(effectiveFilters);
      const response = await api.get<MapPinListResponse>(
        `/pins/map?${params.toString()}`,
      );
      return response;
    },
  });
}
