import type { IncidentStatus, IncidentType } from "@pin/contracts/incidents";
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";

export interface IncidentDateRange {
  from: string | null;
  to: string | null;
}

interface IncidentFiltersState {
  viewMode: "list" | "map";
  statusFilter: IncidentStatus | null;
  typeFilter: IncidentType | null;
  subcategoryFilter: string | null;
  dateRange: IncidentDateRange;
}

interface IncidentFiltersActions {
  setViewMode: (mode: "list" | "map") => void;
  setStatusFilter: (status: IncidentStatus | null) => void;
  setTypeFilter: (type: IncidentType | null) => void;
  setSubcategoryFilter: (subcategory: string | null) => void;
  setDateRange: (dateRange: IncidentDateRange) => void;
  clearDateRange: () => void;
  clearAllFilters: () => void;
  resetFilters: () => void;
}

interface IncidentFiltersStore {
  state: IncidentFiltersState;
  actions: IncidentFiltersActions;
}

const getInitialState = (): IncidentFiltersState => ({
  viewMode: "list",
  statusFilter: null,
  typeFilter: null,
  subcategoryFilter: null,
  dateRange: { from: null, to: null },
});

export const useIncidentFiltersStore = create<IncidentFiltersStore>((set) => ({
  state: getInitialState(),
  actions: {
    setViewMode: (viewMode) =>
      set((store) => ({ state: { ...store.state, viewMode } })),
    setStatusFilter: (statusFilter) =>
      set((store) => ({ state: { ...store.state, statusFilter } })),
    setTypeFilter: (typeFilter) =>
      set((store) => ({
        state: { ...store.state, typeFilter, subcategoryFilter: null },
      })),
    setSubcategoryFilter: (subcategoryFilter) =>
      set((store) => ({ state: { ...store.state, subcategoryFilter } })),
    setDateRange: (dateRange) =>
      set((store) => ({ state: { ...store.state, dateRange } })),
    clearDateRange: () =>
      set((store) => ({
        state: { ...store.state, dateRange: { from: null, to: null } },
      })),
    clearAllFilters: () =>
      set((store) => ({
        state: {
          ...getInitialState(),
          viewMode: store.state.viewMode,
        },
      })),
    resetFilters: () => set({ state: getInitialState() }),
  },
}));

export const useIncidentFiltersState = () =>
  useIncidentFiltersStore(useShallow((store) => store.state));
export const useIncidentFiltersActions = () =>
  useIncidentFiltersStore(useShallow((store) => store.actions));
export const useIncidentStatusFilter = () =>
  useIncidentFiltersStore((store) => store.state.statusFilter);
export const useIncidentTypeFilter = () =>
  useIncidentFiltersStore((store) => store.state.typeFilter);
export const useIncidentSubcategoryFilter = () =>
  useIncidentFiltersStore((store) => store.state.subcategoryFilter);
export const useIncidentViewMode = () =>
  useIncidentFiltersStore((store) => store.state.viewMode);
export const useIncidentDateRange = () =>
  useIncidentFiltersStore(useShallow((store) => store.state.dateRange));
export const useIncidentHasActiveFilters = () =>
  useIncidentFiltersStore(
    (store) =>
      store.state.statusFilter !== null ||
      store.state.typeFilter !== null ||
      store.state.subcategoryFilter !== null ||
      store.state.dateRange.from !== null ||
      store.state.dateRange.to !== null,
  );
export const useIncidentActiveFilterCount = () =>
  useIncidentFiltersStore((store) => {
    let count = 0;
    if (store.state.statusFilter !== null) count++;
    if (store.state.typeFilter !== null) count++;
    if (store.state.subcategoryFilter !== null) count++;
    if (
      store.state.dateRange.from !== null ||
      store.state.dateRange.to !== null
    )
      count++;
    return count;
  });
