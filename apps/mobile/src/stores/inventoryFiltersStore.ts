import type { Department } from "@pin/contracts/entities";
import type { InventoryStockStatus } from "@pin/contracts/inventory";
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";

export type LevelName = string;

export type ViewMode = "inventory" | "map";

interface InventoryFiltersStore {
  activeLevelFilter: LevelName | null;
  activeDepartmentsFilter: Department[];
  activeCategoriesFilter: string[];
  activeStatusFilter: InventoryStockStatus[];
  viewMode: ViewMode;
  inventoryCount: number;

  actions: {
    toggleLevelFilter: (levelName: LevelName) => void;
    setDepartmentsFilter: (departments: Department[]) => void;
    setCategoriesFilter: (categories: string[]) => void;
    setStatusFilter: (status: InventoryStockStatus[]) => void;
    setViewMode: (viewMode: ViewMode) => void;
    setInventoryCount: (count: number) => void;
    clearAllFilters: () => void;
    reset: () => void;
  };
}

const useInventorytFiltersStore = create<InventoryFiltersStore>((set) => ({
  activeLevelFilter: null,
  activeDepartmentsFilter: [],
  activeCategoriesFilter: [],
  activeStatusFilter: [],
  viewMode: "inventory",
  inventoryCount: 0,

  actions: {
    toggleLevelFilter: (levelName: LevelName) =>
      set((state) => {
        const isCurrentlyActive = state.activeLevelFilter === levelName;

        return {
          activeLevelFilter: isCurrentlyActive ? null : levelName,
        };
      }),

    setDepartmentsFilter: (departments: Department[]) =>
      set({ activeDepartmentsFilter: departments }),

    setCategoriesFilter: (categories: string[]) =>
      set({ activeCategoriesFilter: categories }),

    setStatusFilter: (status: InventoryStockStatus[]) =>
      set({ activeStatusFilter: status }),

    setViewMode: (viewMode: ViewMode) => set({ viewMode }),

    setInventoryCount: (count: number) => set({ inventoryCount: count }),

    clearAllFilters: () =>
      set({
        activeLevelFilter: null,
        activeCategoriesFilter: [],
        activeStatusFilter: [],
      }),

    reset: () =>
      set({
        activeLevelFilter: null,
        activeDepartmentsFilter: [],
        activeCategoriesFilter: [],
        activeStatusFilter: [],
        viewMode: "inventory",
        inventoryCount: 0,
      }),
  },
}));

export const useActiveLevelFilter = () =>
  useInventorytFiltersStore(useShallow((state) => state.activeLevelFilter));

export const useActiveCategoriesFilter = () =>
  useInventorytFiltersStore(
    useShallow((state) => state.activeCategoriesFilter),
  );

export const useActiveStatusFilter = () =>
  useInventorytFiltersStore(useShallow((state) => state.activeStatusFilter));

export const useActiveDepartmentsFilter = () =>
  useInventorytFiltersStore(
    useShallow((state) => state.activeDepartmentsFilter),
  );

export const useViewMode = () =>
  useInventorytFiltersStore(useShallow((state) => state.viewMode));

export const useHasActiveInventoryFilters = () => {
  const activeFilters = useInventorytFiltersStore(
    useShallow((state) => [
      state.activeLevelFilter ? 1 : 0,
      state.activeStatusFilter.length ? 1 : 0,
      state.activeCategoriesFilter.length ? 1 : 0,
    ]),
  );
  return activeFilters.reduce((acc, cur) => (acc += cur), 0) > 0;
};

export const useActiveInventoryFilterCount = () => {
  const activeFilters = useInventorytFiltersStore(
    useShallow((state) => [
      state.activeLevelFilter ? 1 : 0,
      state.activeStatusFilter.length ? 1 : 0,
      state.activeCategoriesFilter.length ? 1 : 0,
    ]),
  );
  return activeFilters.reduce((acc, cur) => (acc += cur), 0);
};

export const useCurrentTabItemCount = () => {
  const inventoryCount = useInventorytFiltersStore(
    useShallow((state) => state.inventoryCount),
  );
  return inventoryCount;
};

export const useInventoryFiltersActions = () =>
  useInventorytFiltersStore(useShallow((state) => state.actions));

export { useInventorytFiltersStore };
