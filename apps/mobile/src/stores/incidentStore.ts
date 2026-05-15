import type { IncidentType } from "@pin/contracts/incidents";
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";

interface IncidentState {
  incidentType: IncidentType | null;
  incidentSubcategory: string | null;
  selectedFollowerIds: Set<string>;
}

interface IncidentActions {
  setIncidentType: (type: IncidentType | null) => void;
  setIncidentSubcategory: (subcategory: string | null) => void;
  setSelectedFollowerIds: (ids: Set<string>) => void;
  reset: () => void;
}

interface IncidentStore {
  state: IncidentState;
  actions: IncidentActions;
}

const getInitialState = (): IncidentState => ({
  incidentType: "SECURITY",
  incidentSubcategory: null,
  selectedFollowerIds: new Set(),
});

export const useIncidentStore = create<IncidentStore>((set) => ({
  state: getInitialState(),
  actions: {
    setIncidentType: (incidentType) =>
      set((store) => ({
        state: { ...store.state, incidentType, incidentSubcategory: null },
      })),
    setIncidentSubcategory: (incidentSubcategory) =>
      set((store) => ({
        state: { ...store.state, incidentSubcategory },
      })),
    setSelectedFollowerIds: (selectedFollowerIds) =>
      set((store) => ({
        state: { ...store.state, selectedFollowerIds },
      })),
    reset: () =>
      set({
        state: getInitialState(),
      }),
  },
}));

export const useIncidentState = () =>
  useIncidentStore(useShallow((store) => store.state));
export const useIncidentActions = () =>
  useIncidentStore(useShallow((store) => store.actions));

export const useIncidentFollowerIds = () =>
  useIncidentStore((store) => store.state.selectedFollowerIds);
