import type { EquipmentFilters } from "@pin/contracts/entities";
import { useMemo } from "react";
import {
  useActiveBuildingFilter,
  useActiveConditionFilter,
  useActiveDepartmentsFilter,
  useActiveEndOfLifeYearFilter,
  useActiveEquipmentTypeFilter,
  useActiveLevelFilter,
} from "src/stores/equipmentFiltersStore";
import { useLevels } from "src/stores/tenantStore";
import { buildEquipmentApiFilters } from "src/utils/equipmentFilterUtils";

interface UseEquipmentFiltersReturn {
  filters: EquipmentFilters;
  hasLevelSelected: boolean;
}

function useEquipmentFilters(): UseEquipmentFiltersReturn {
  const levels = useLevels();
  const activeConditionFilter = useActiveConditionFilter();
  const activeLevelFilter = useActiveLevelFilter();
  const activeBuildingFilter = useActiveBuildingFilter();
  const activeDepartmentsFilter = useActiveDepartmentsFilter();
  const activeEquipmentTypeFilter = useActiveEquipmentTypeFilter();
  const activeEndOfLifeYearFilter = useActiveEndOfLifeYearFilter();

  const filters = useMemo(
    () =>
      buildEquipmentApiFilters(
        {
          activeConditionFilter,
          activeLevelFilter,
          activeBuildingFilter,
          activeDepartmentsFilter,
          activeEquipmentTypeFilter,
          activeEndOfLifeYearFilter,
        },
        levels,
      ),
    [
      activeConditionFilter,
      activeLevelFilter,
      activeBuildingFilter,
      activeDepartmentsFilter,
      activeEquipmentTypeFilter,
      activeEndOfLifeYearFilter,
      levels,
    ],
  );

  return {
    filters,
    hasLevelSelected: !!activeLevelFilter,
  };
}

export default useEquipmentFilters;
