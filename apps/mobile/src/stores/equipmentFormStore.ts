import type {
  Department,
  EquipmentType,
  Manufacturer,
  Media,
} from "@pin/contracts/entities";
import type { EquipmentCondition } from "@pin/contracts/equipment";
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";

export interface EquipmentLocation {
  coordinates: string;
  mappedinLocationId?: string;
  locationName?: string;
  levelId?: string;
  levelName?: string;
}

interface NewEquipmentState {
  name: string;
  serialNumber: string;
  modelName: string;
  capitalCost: string;
  selectedEquipmentType: EquipmentType | null;
  selectedManufacturer: Manufacturer | null;
  selectedDepartments: Department[];
  installDate: Date | null;
  endOfLifeDate: Date | null;
  condition: EquipmentCondition;
  location: EquipmentLocation | null;
  media: Media[];
}

interface NewEquipmentActions {
  setName: (name: string) => void;
  setSerialNumber: (serialNumber: string) => void;
  setModelName: (modelName: string) => void;
  setCapitalCost: (capitalCost: string) => void;
  setSelectedEquipmentType: (equipmentType: EquipmentType | null) => void;
  setSelectedManufacturer: (manufacturer: Manufacturer | null) => void;
  setSelectedDepartments: (departments: Department[]) => void;
  setInstallDate: (date: Date | null) => void;
  setEndOfLifeDate: (date: Date | null) => void;
  setCondition: (condition: EquipmentCondition) => void;
  setLocation: (location: EquipmentLocation | null) => void;
  addMedia: (media: Media[]) => void;
  removeMedia: (removedMedia: Media) => void;
  resetEquipmentState: () => void;
}

interface NewEquipmentStore {
  state: NewEquipmentState;
  actions: NewEquipmentActions;
}

const initialState: NewEquipmentState = {
  name: "",
  serialNumber: "",
  modelName: "",
  capitalCost: "",
  selectedEquipmentType: null,
  selectedManufacturer: null,
  selectedDepartments: [],
  installDate: null,
  endOfLifeDate: null,
  condition: "GOOD",
  location: null,
  media: [],
};

export const useEquipmentFormStore = create<NewEquipmentStore>((set) => ({
  state: initialState,
  actions: {
    setName: (name) =>
      set((store) => ({
        state: { ...store.state, name },
      })),
    setSerialNumber: (serialNumber) =>
      set((store) => ({
        state: { ...store.state, serialNumber },
      })),
    setModelName: (modelName) =>
      set((store) => ({
        state: { ...store.state, modelName },
      })),
    setCapitalCost: (capitalCost) =>
      set((store) => ({
        state: { ...store.state, capitalCost },
      })),
    setSelectedEquipmentType: (selectedEquipmentType) =>
      set((store) => ({
        state: { ...store.state, selectedEquipmentType },
      })),
    setSelectedManufacturer: (selectedManufacturer) =>
      set((store) => ({
        state: { ...store.state, selectedManufacturer },
      })),
    setSelectedDepartments: (selectedDepartments) =>
      set((store) => ({
        state: { ...store.state, selectedDepartments },
      })),
    setInstallDate: (installDate) =>
      set((store) => ({
        state: { ...store.state, installDate },
      })),
    setEndOfLifeDate: (endOfLifeDate) =>
      set((store) => ({
        state: { ...store.state, endOfLifeDate },
      })),
    setCondition: (condition) =>
      set((store) => ({
        state: { ...store.state, condition },
      })),
    setLocation: (location) =>
      set((store) => ({
        state: { ...store.state, location },
      })),
    addMedia: (media: Media[]) =>
      set((store) => ({
        state: { ...store.state, media: [...media, ...store.state.media] },
      })),
    removeMedia: (removedMedia: Media) =>
      set((store) => ({
        state: {
          ...store.state,
          media: store.state.media.filter((m) => m.id !== removedMedia.id),
        },
      })),
    resetEquipmentState: () =>
      set(() => ({
        state: initialState,
      })),
  },
}));

export const useEquipmentFormState = () =>
  useEquipmentFormStore(useShallow((store) => store.state));
export const useEquipmentFormActions = () =>
  useEquipmentFormStore((store) => store.actions);
export const useEquipmentName = () =>
  useEquipmentFormStore((store) => store.state.name);
export const useEquipmentSerialNumber = () =>
  useEquipmentFormStore((store) => store.state.serialNumber);
export const useEquipmentModelName = () =>
  useEquipmentFormStore((store) => store.state.modelName);
export const useEquipmentCapitalCost = () =>
  useEquipmentFormStore((store) => store.state.capitalCost);
export const useSelectedEquipmentType = () =>
  useEquipmentFormStore((store) => store.state.selectedEquipmentType);
export const useSelectedManufacturer = () =>
  useEquipmentFormStore((store) => store.state.selectedManufacturer);
export const useSelectedDepartments = () =>
  useEquipmentFormStore((store) => store.state.selectedDepartments);
export const useInstallDate = () =>
  useEquipmentFormStore((store) => store.state.installDate);
export const useEndOfLifeDate = () =>
  useEquipmentFormStore((store) => store.state.endOfLifeDate);
export const useEquipmentCondition = () =>
  useEquipmentFormStore((store) => store.state.condition);
export const useEquipmentLocation = () =>
  useEquipmentFormStore((store) => store.state.location);
export const useEquipmentMedia = () =>
  useEquipmentFormStore((store) => store.state.media);
