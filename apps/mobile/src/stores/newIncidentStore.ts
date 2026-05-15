import type { Media, User } from "@pin/contracts/entities";
import type { IncidentType } from "@pin/contracts/incidents";
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";

export interface IncidentReport {
  timeOfCall: string | null;
  dispatched: string | null;
  onScene: string | null;
  cleared: string | null;
  notes: string | null;
}

export interface IncidentLocation {
  coordinates: string;
  levelId: string | null;
  mappedinLocationId: string | null;
  locationName: string | null;
}

interface NewIncidentState {
  title: string;
  description: string;
  incidentType: IncidentType | null;
  incidentSubcategory: string | null;
  incidentReport: IncidentReport;
  location: IncidentLocation | null;
  equipmentId: string | null;
  media: Media[];
  followers: User[];
  assigneeId: string | null;
}

interface NewIncidentActions {
  setTitle: (title: string) => void;
  setDescription: (description: string) => void;
  setIncidentType: (type: IncidentType | null) => void;
  setIncidentSubcategory: (subcategory: string | null) => void;
  setIncidentReport: (report: Partial<IncidentReport>) => void;
  setLocation: (location: IncidentLocation | null) => void;
  setEquipmentId: (equipmentId: string | null) => void;
  addMedia: (media: Media[]) => void;
  removeMedia: (removedMedia: Media) => void;
  setFollowers: (followers: User[]) => void;
  setAssigneeId: (assigneeId: string | null) => void;
  reset: () => void;
}

interface NewIncidentStore {
  state: NewIncidentState;
  actions: NewIncidentActions;
}

const getInitialState = (): NewIncidentState => ({
  title: "",
  description: "",
  incidentType: null,
  incidentSubcategory: null,
  incidentReport: {
    timeOfCall: null,
    dispatched: null,

    onScene: null,
    cleared: null,
    notes: null,
  },
  location: null,
  equipmentId: null,
  media: [],
  followers: [],
  assigneeId: null,
});

export const useNewIncidentStore = create<NewIncidentStore>((set) => ({
  state: getInitialState(),
  actions: {
    setTitle: (title) => set((store) => ({ state: { ...store.state, title } })),
    setDescription: (description) =>
      set((store) => ({ state: { ...store.state, description } })),
    setIncidentType: (incidentType) =>
      set((store) => ({ state: { ...store.state, incidentType } })),
    setIncidentSubcategory: (incidentSubcategory) =>
      set((store) => ({ state: { ...store.state, incidentSubcategory } })),
    setIncidentReport: (report) =>
      set((store) => ({
        state: {
          ...store.state,
          incidentReport: { ...store.state.incidentReport, ...report },
        },
      })),
    setLocation: (location) =>
      set((store) => ({ state: { ...store.state, location } })),
    setEquipmentId: (equipmentId) =>
      set((store) => ({ state: { ...store.state, equipmentId } })),
    addMedia: (media) =>
      set((store) => ({
        state: { ...store.state, media: [...media, ...store.state.media] },
      })),
    removeMedia: (removedMedia) =>
      set((store) => ({
        state: {
          ...store.state,
          media: store.state.media.filter((m) => m.id !== removedMedia.id),
        },
      })),
    setFollowers: (followers) =>
      set((store) => ({ state: { ...store.state, followers } })),
    setAssigneeId: (assigneeId) =>
      set((store) => ({ state: { ...store.state, assigneeId } })),
    reset: () => set({ state: getInitialState() }),
  },
}));

export const useNewIncidentState = () =>
  useNewIncidentStore(useShallow((store) => store.state));
export const useNewIncidentActions = () =>
  useNewIncidentStore(useShallow((store) => store.actions));

export const useNewIncidentTitle = () =>
  useNewIncidentStore((store) => store.state.title);
export const useNewIncidentDescription = () =>
  useNewIncidentStore((store) => store.state.description);
export const useNewIncidentType = () =>
  useNewIncidentStore((store) => store.state.incidentType);
export const useNewIncidentSubcategory = () =>
  useNewIncidentStore((store) => store.state.incidentSubcategory);
export const useNewIncidentReport = () =>
  useNewIncidentStore((store) => store.state.incidentReport);
export const useNewIncidentLocation = () =>
  useNewIncidentStore((store) => store.state.location);
export const useNewIncidentMedia = () =>
  useNewIncidentStore((store) => store.state.media);
export const useNewIncidentFollowers = () =>
  useNewIncidentStore((store) => store.state.followers);
export const useNewIncidentAssigneeId = () =>
  useNewIncidentStore((store) => store.state.assigneeId);
