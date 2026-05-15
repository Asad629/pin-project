import type {
  Department,
  EquipmentFilters,
  EquipmentType,
  TenantLevel,
} from "@pin/contracts/entities";
import type { EquipmentCondition } from "@pin/contracts/equipment";
import type { BuildingName, LevelName } from "src/stores/equipmentFiltersStore";

interface BuildEquipmentApiFiltersParams {
  activeConditionFilter: EquipmentCondition | null;
  activeLevelFilter: LevelName | null;
  activeBuildingFilter: BuildingName | null;
  activeDepartmentsFilter: Department[];
  activeEquipmentTypeFilter: EquipmentType | null;
  activeEndOfLifeYearFilter: number | null;
}

function getLevelIdByName(
  levelName: string,
  levels: TenantLevel[],
): string | undefined {
  const level = levels.find((l) => l.name === levelName);
  return level?.mappedinId;
}

export function buildEquipmentApiFilters(
  state: BuildEquipmentApiFiltersParams,
  levels: TenantLevel[],
): EquipmentFilters {
  const filters: EquipmentFilters = {};

  if (state.activeConditionFilter) {
    filters.condition = state.activeConditionFilter;
  }

  if (state.activeEquipmentTypeFilter) {
    filters.equipmentTypeId = state.activeEquipmentTypeFilter.id;
  }

  if (
    state.activeDepartmentsFilter.length > 0 &&
    !state.activeEquipmentTypeFilter
  ) {
    filters.departmentIds = state.activeDepartmentsFilter.map((d) => d.id);
  }

  if (state.activeBuildingFilter) {
    filters.building = state.activeBuildingFilter;
  }

  if (state.activeLevelFilter) {
    const levelId = getLevelIdByName(state.activeLevelFilter, levels);
    if (levelId) {
      filters.levelId = levelId;
    }
  }

  if (state.activeEndOfLifeYearFilter) {
    filters.endOfLifeYear = state.activeEndOfLifeYearFilter;
  }

  return filters;
}
