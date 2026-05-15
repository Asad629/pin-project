import type { IncidentFilters } from "@pin/contracts/entities";
import { useMemo } from "react";
import { useIncidentFiltersState } from "src/stores/incidentFiltersStore";

interface UseIncidentFiltersOptions {
  levelId?: string;
}

export default function useIncidentFilters(
  options: UseIncidentFiltersOptions = {},
): IncidentFilters {
  const { levelId } = options;
  const filtersState = useIncidentFiltersState();

  return useMemo(
    (): IncidentFilters => ({
      status: filtersState.statusFilter ?? undefined,
      incidentType: filtersState.typeFilter ?? undefined,
      incidentSubcategory: filtersState.subcategoryFilter ?? undefined,
      levelId,
      createdAfter: filtersState.dateRange.from ?? undefined,
      createdBefore: filtersState.dateRange.to ?? undefined,
    }),
    [filtersState, levelId],
  );
}
