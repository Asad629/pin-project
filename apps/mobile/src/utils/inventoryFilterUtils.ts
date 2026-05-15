import type {
  Department,
  InventoryFilters,
  TenantLevel,
} from "@pin/contracts/entities";
import type { InventoryStockStatus } from "@pin/contracts/inventory";
import type { LevelName } from "src/stores/inventoryFiltersStore";

interface BuildInventoryApiFiltersParams {
  activeLevelFilter: LevelName | null;
  activeDepartmentsFilter: Department[];
  activeStatusFilter: InventoryStockStatus[];
  activeCategoriesFilter: string[];
}

function getLevelIdByName(
  levelName: string,
  levels: TenantLevel[],
): string | undefined {
  const level = levels.find((l) => l.name === levelName);
  return level?.mappedinId;
}

export function buildInventoryApiFilters(
  state: BuildInventoryApiFiltersParams,
  levels: TenantLevel[],
): InventoryFilters {
  const filters: InventoryFilters = {};

  if (state.activeDepartmentsFilter.length > 0) {
    filters.departmentIds = state.activeDepartmentsFilter.map((d) => d.id);
  }

  if (state.activeLevelFilter) {
    const levelId = getLevelIdByName(state.activeLevelFilter, levels);
    if (levelId) {
      filters.levelId = levelId;
    }
  }
  filters.categoriesIds = state.activeCategoriesFilter;
  filters.status = state.activeStatusFilter;

  return filters;
}
