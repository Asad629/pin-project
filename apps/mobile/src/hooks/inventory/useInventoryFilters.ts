import type { InventoryFilters } from "@pin/contracts/entities";
import { useMemo } from "react";
import {
  useActiveCategoriesFilter,
  useActiveDepartmentsFilter,
  useActiveLevelFilter,
  useActiveStatusFilter,
} from "src/stores/inventoryFiltersStore";
import { useLevels } from "src/stores/tenantStore";
import { buildInventoryApiFilters } from "src/utils/inventoryFilterUtils";

interface UseInventoryFiltersReturn {
  filters: InventoryFilters;
  hasLevelSelected: boolean;
}

function useInventoryFilters(): UseInventoryFiltersReturn {
  const levels = useLevels();
  const activeLevelFilter = useActiveLevelFilter();
  const activeDepartmentsFilter = useActiveDepartmentsFilter();
  const activeCategoriesFilter = useActiveCategoriesFilter();
  const activeStatusFilter = useActiveStatusFilter();

  const filters = useMemo(
    () =>
      buildInventoryApiFilters(
        {
          activeLevelFilter,
          activeDepartmentsFilter,
          activeCategoriesFilter,
          activeStatusFilter,
        },
        levels,
      ),
    [
      activeLevelFilter,
      activeDepartmentsFilter,
      activeCategoriesFilter,
      activeStatusFilter,
      levels,
    ],
  );

  return {
    filters,
    hasLevelSelected: !!activeLevelFilter,
  };
}

export default useInventoryFilters;
