import type { Department, EquipmentType } from "@pin/contracts/entities";
import type { EquipmentCondition } from "@pin/contracts/equipment";
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";

export const CONDITION_OPTIONS = [
  { value: "EXCELLENT" as const, label: "Excellent" },
  { value: "GOOD" as const, label: "Good" },
  { value: "POOR" as const, label: "Poor" },
  { value: "OUT_OF_SERVICE" as const, label: "Out of Service" },
] as const;

export type LevelName = string;
export type BuildingName = string;

export type ViewMode = "equipment" | "map";

interface EquipmentFiltersStore {
  activeConditionFilter: EquipmentCondition | null;
  activeLevelFilter: LevelName | null;
  activeBuildingFilter: BuildingName | null;
  activeDepartmentsFilter: Department[];
  activeEquipmentTypeFilter: EquipmentType | null;
  activeEndOfLifeYearFilter: number | null;
  viewMode: ViewMode;
  equipmentCount: number;

  actions: {
    toggleConditionFilter: (condition: EquipmentCondition) => void;
    toggleLevelFilter: (levelName: LevelName) => void;
    toggleBuildingFilter: (buildingName: BuildingName) => void;
    setDepartmentsFilter: (departments: Department[]) => void;
    toggleEquipmentTypeFilter: (equipmentType: EquipmentType) => void;
    toggleEndOfLifeYearFilter: (year: number) => void;
    setViewMode: (viewMode: ViewMode) => void;
    setEquipmentCount: (count: number) => void;
    clearAllFilters: () => void;
    reset: () => void;
  };
}

const useEquipmentFiltersStore = create<EquipmentFiltersStore>((set) => ({
  activeConditionFilter: null,
  activeLevelFilter: null,
  activeBuildingFilter: null,
  activeDepartmentsFilter: [],
  activeEquipmentTypeFilter: null,
  activeEndOfLifeYearFilter: null,
  viewMode: "equipment",
  equipmentCount: 0,

  actions: {
    toggleConditionFilter: (condition: EquipmentCondition) =>
      set((state) => {
        const isCurrentlyActive = state.activeConditionFilter === condition;

        return {
          activeConditionFilter: isCurrentlyActive ? null : condition,
        };
      }),

    toggleLevelFilter: (levelName: LevelName) =>
      set((state) => {
        const isCurrentlyActive = state.activeLevelFilter === levelName;

        return {
          activeLevelFilter: isCurrentlyActive ? null : levelName,
        };
      }),

    toggleBuildingFilter: (buildingName: BuildingName) =>
      set((state) => {
        const isCurrentlyActive = state.activeBuildingFilter === buildingName;

        return {
          activeBuildingFilter: isCurrentlyActive ? null : buildingName,
        };
      }),

    setDepartmentsFilter: (departments: Department[]) =>
      set({ activeDepartmentsFilter: departments }),

    toggleEquipmentTypeFilter: (equipmentType: EquipmentType) =>
      set((state) => {
        const isCurrentlyActive =
          state.activeEquipmentTypeFilter?.id === equipmentType.id;

        return {
          activeEquipmentTypeFilter: isCurrentlyActive ? null : equipmentType,
        };
      }),

    toggleEndOfLifeYearFilter: (year: number) =>
      set((state) => ({
        activeEndOfLifeYearFilter:
          state.activeEndOfLifeYearFilter === year ? null : year,
      })),

    setViewMode: (viewMode: ViewMode) => set({ viewMode }),

    setEquipmentCount: (count: number) => set({ equipmentCount: count }),

    clearAllFilters: () =>
      set({
        activeConditionFilter: null,
        activeLevelFilter: null,
        activeBuildingFilter: null,
        activeEquipmentTypeFilter: null,
        activeEndOfLifeYearFilter: null,
      }),

    reset: () =>
      set({
        activeConditionFilter: null,
        activeLevelFilter: null,
        activeBuildingFilter: null,
        activeDepartmentsFilter: [],
        activeEquipmentTypeFilter: null,
        activeEndOfLifeYearFilter: null,
        viewMode: "equipment",
        equipmentCount: 0,
      }),
  },
}));

export const useActiveConditionFilter = () =>
  useEquipmentFiltersStore(useShallow((state) => state.activeConditionFilter));

export const useActiveLevelFilter = () =>
  useEquipmentFiltersStore(useShallow((state) => state.activeLevelFilter));

export const useActiveBuildingFilter = () =>
  useEquipmentFiltersStore(useShallow((state) => state.activeBuildingFilter));

export const useActiveDepartmentsFilter = () =>
  useEquipmentFiltersStore(
    useShallow((state) => state.activeDepartmentsFilter),
  );

export const useActiveEquipmentTypeFilter = () =>
  useEquipmentFiltersStore(
    useShallow((state) => state.activeEquipmentTypeFilter),
  );

export const useActiveEndOfLifeYearFilter = () =>
  useEquipmentFiltersStore(
    useShallow((state) => state.activeEndOfLifeYearFilter),
  );

export const useViewMode = () =>
  useEquipmentFiltersStore(useShallow((state) => state.viewMode));

export const useHasActiveEquipmentFilters = () => {
  const activeConditionFilter = useEquipmentFiltersStore(
    useShallow((state) => state.activeConditionFilter),
  );
  const activeLevelFilter = useEquipmentFiltersStore(
    useShallow((state) => state.activeLevelFilter),
  );
  const activeBuildingFilter = useEquipmentFiltersStore(
    useShallow((state) => state.activeBuildingFilter),
  );
  const activeEquipmentTypeFilter = useEquipmentFiltersStore(
    useShallow((state) => state.activeEquipmentTypeFilter),
  );
  const activeEndOfLifeYearFilter = useEquipmentFiltersStore(
    useShallow((state) => state.activeEndOfLifeYearFilter),
  );
  return (
    activeConditionFilter !== null ||
    activeLevelFilter !== null ||
    activeBuildingFilter !== null ||
    activeEquipmentTypeFilter !== null ||
    activeEndOfLifeYearFilter !== null
  );
};

export const useActiveEquipmentFilterCount = () => {
  const activeConditionFilter = useEquipmentFiltersStore(
    useShallow((state) => state.activeConditionFilter),
  );
  const activeLevelFilter = useEquipmentFiltersStore(
    useShallow((state) => state.activeLevelFilter),
  );
  const activeBuildingFilter = useEquipmentFiltersStore(
    useShallow((state) => state.activeBuildingFilter),
  );
  const activeEquipmentTypeFilter = useEquipmentFiltersStore(
    useShallow((state) => state.activeEquipmentTypeFilter),
  );
  const activeEndOfLifeYearFilter = useEquipmentFiltersStore(
    useShallow((state) => state.activeEndOfLifeYearFilter),
  );
  return (
    (activeConditionFilter ? 1 : 0) +
    (activeLevelFilter ? 1 : 0) +
    (activeBuildingFilter ? 1 : 0) +
    (activeEquipmentTypeFilter ? 1 : 0) +
    (activeEndOfLifeYearFilter ? 1 : 0)
  );
};

export const useCurrentTabItemCount = () => {
  const equipmentCount = useEquipmentFiltersStore(
    useShallow((state) => state.equipmentCount),
  );
  return equipmentCount;
};

export const useEquipmentFiltersActions = () =>
  useEquipmentFiltersStore(useShallow((state) => state.actions));

export { useEquipmentFiltersStore };
