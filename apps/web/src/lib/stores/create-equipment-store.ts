import type {
  Department,
  EquipmentType,
  Manufacturer,
  Media,
} from "@pin/contracts/entities";
import type { EquipmentCondition } from "@pin/contracts/equipment";
import { create } from "zustand";

export interface EquipmentLocation {
  coordinates: string;
  levelId: string;
  mappedinLocationId?: string | null;
  locationName?: string;
}

interface CreateEquipmentState {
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

interface CreateEquipmentActions {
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
  reset: () => void;
}

interface CreateEquipmentStore {
  state: CreateEquipmentState;
  actions: CreateEquipmentActions;
}

const initialState: CreateEquipmentState = {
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

export const useCreateEquipmentStoreInternal = create<CreateEquipmentStore>(
  (set) => ({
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
          state: { ...store.state, media: [...store.state.media, ...media] },
        })),
      removeMedia: (removedMedia: Media) =>
        set((store) => ({
          state: {
            ...store.state,
            media: store.state.media.filter((m) => m.id !== removedMedia.id),
          },
        })),
      reset: () =>
        set(() => ({
          state: {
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
          },
        })),
    },
  }),
);

// Export selectors
export const useCreateEquipmentStore = () =>
  useCreateEquipmentStoreInternal((store) => store.state);
export const useCreateEquipmentActions = () =>
  useCreateEquipmentStoreInternal((store) => store.actions);
