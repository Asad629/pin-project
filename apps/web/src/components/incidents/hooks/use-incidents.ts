import { api } from "@/lib/api";
import { useAuthStore } from "@/lib/stores";
import type { IncidentListResponse } from "@pin/contracts/entities";
import type { IncidentListQuery } from "@pin/contracts/incidents";
import { incidentKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";

function buildFilterParams(
  filters: Partial<IncidentListQuery>,
): URLSearchParams {
  const params = new URLSearchParams();

  if (filters.status) params.set("status", filters.status);
  if (filters.incidentType) params.set("incidentType", filters.incidentType);
  if (filters.incidentSubcategory)
    params.set("incidentSubcategory", filters.incidentSubcategory);
  if (filters.levelId) params.set("levelId", filters.levelId);
  if (filters.createdAfter) params.set("createdAfter", filters.createdAfter);
  if (filters.createdBefore) params.set("createdBefore", filters.createdBefore);
  if (filters.limit !== undefined) params.set("limit", String(filters.limit));
  if (filters.offset !== undefined)
    params.set("offset", String(filters.offset));

  return params;
}

export function useIncidents(filters?: Partial<IncidentListQuery>) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const effectiveFilters = filters || {};

  return useQuery({
    queryKey: incidentKeys.list(effectiveFilters),
    queryFn: async () => {
      const params = buildFilterParams(effectiveFilters);
      const response = await api.get<IncidentListResponse>(
        `/incidents/list?${params.toString()}`,
      );
      return response;
    },
    enabled: isAuthenticated,
  });
}

export function useSearchIncidents(
  query: string,
  filters?: Partial<IncidentListQuery>,
  page: number = 0,
  pageSize: number = 20,
) {
  return useQuery({
    queryKey: incidentKeys.search(query, filters, page, pageSize),
    queryFn: async () => {
      if (!query.trim())
        return { data: [], meta: { totalCount: 0 } } as IncidentListResponse;

      const params = buildFilterParams({
        ...filters,
        limit: pageSize,
        offset: page * pageSize,
      });
      params.set("q", query.trim());

      return api.get<IncidentListResponse>(
        `/incidents/search?${params.toString()}`,
      );
    },
    enabled: query.trim().length > 0,
  });
}

export function useMapIncidents(filters: Partial<IncidentListQuery>) {
  return useQuery({
    queryKey: incidentKeys.map(filters),
    queryFn: async () => {
      const params = buildFilterParams(filters);
      const response = await api.get<IncidentListResponse>(
        `/incidents/map?${params.toString()}`,
      );
      return response;
    },
    enabled: !!filters.levelId,
  });
}
