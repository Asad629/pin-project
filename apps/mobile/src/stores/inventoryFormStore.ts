import type {
  Department,
  Equipment,
  InventoryCategory,
  Media,
  Supplier,
} from "@pin/contracts/entities";
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";

export interface InventoryLocation {
  coordinates: string;
  mappedinLocationId?: string;
  locationName?: string;
  levelId?: string;
  levelName?: string;
}

export interface NewInventoryState {
  name: string;
  internalId: string;
  quantityOnHand: number;
  maxQuantityOnHand: number | null;
  minThreshold: number | null;
  unit: string;
  costPerUnit: number | null;
  physicalLocation: string;
  selectedDepartment: Department | null;
  selectedCategory: InventoryCategory | null;
  selectedSupplier: Supplier | null;
  selectedEquipment: Equipment | null;
  selectedLocation: Location | null;
  media: Media[];
}

interface NewInventoryActions {
  setName: (name: string) => void;
  setInternalId: (id: string) => void;
  setQuantityOnHand: (qty: number) => void;
  setMaxQuantityOnHand: (qty: number | null) => void;
  setMinThreshold: (qty: number | null) => void;
  setUnit: (unit: string) => void;
  setCostPerUnit: (cost: number | null) => void;
  setPhysicalLocation: (location: string) => void;
  setSelectedDepartment: (dept: Department | null) => void;
  setSelectedCategory: (cat: InventoryCategory | null) => void;
  setSelectedSupplier: (supplier: Supplier | null) => void;
  setSelectedEquipment: (equipment: Equipment | null) => void;
  setSelectedLocation: (location: Location | null) => void;
  addMedia: (media: Media[]) => void;
  removeMedia: (removedMedia: Media) => void;
  resetInventoryState: () => void;
}

interface NewInventoryStore {
  state: NewInventoryState;
  actions: NewInventoryActions;
}

const initialState: NewInventoryState = {
  name: "",
  internalId: "",
  quantityOnHand: 0,
  maxQuantityOnHand: 0,
  minThreshold: 0,
  unit: "",
  costPerUnit: null,
  physicalLocation: "",
  selectedDepartment: null,
  selectedCategory: null,
  selectedSupplier: null,
  selectedEquipment: null,
  selectedLocation: null,
  media: [],
};

export const useInventoryFormStore = create<NewInventoryStore>((set) => ({
  state: initialState,
  actions: {
    setName: (name) => set((store) => ({ state: { ...store.state, name } })),
    setInternalId: (internalId) =>
      set((store) => ({ state: { ...store.state, internalId } })),
    setQuantityOnHand: (quantityOnHand) =>
      set((store) => ({ state: { ...store.state, quantityOnHand } })),
    setMaxQuantityOnHand: (maxQuantityOnHand) =>
      set((store) => ({ state: { ...store.state, maxQuantityOnHand } })),
    setMinThreshold: (minThreshold) =>
      set((store) => ({ state: { ...store.state, minThreshold } })),
    setUnit: (unit) => set((store) => ({ state: { ...store.state, unit } })),
    setCostPerUnit: (costPerUnit) =>
      set((store) => ({ state: { ...store.state, costPerUnit } })),
    setPhysicalLocation: (physicalLocation) =>
      set((store) => ({ state: { ...store.state, physicalLocation } })),
    setSelectedDepartment: (selectedDepartment) =>
      set((store) => ({ state: { ...store.state, selectedDepartment } })),
    setSelectedCategory: (selectedCategory) =>
      set((store) => ({ state: { ...store.state, selectedCategory } })),
    setSelectedSupplier: (selectedSupplier) =>
      set((store) => ({ state: { ...store.state, selectedSupplier } })),
    setSelectedEquipment: (selectedEquipment) =>
      set((store) => ({ state: { ...store.state, selectedEquipment } })),
    setSelectedLocation: (selectedLocation) =>
      set((store) => ({ state: { ...store.state, selectedLocation } })),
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
    resetInventoryState: () => set(() => ({ state: initialState })),
  },
}));

export const useInventoryFormState = () =>
  useInventoryFormStore(useShallow((store) => store.state));
export const useInventoryFormActions = () =>
  useInventoryFormStore((store) => store.actions);
export const useInventoryName = () =>
  useInventoryFormStore((store) => store.state.name);
export const useInventoryQty = () =>
  useInventoryFormStore((store) => store.state.quantityOnHand);
export const useInventoryUnit = () =>
  useInventoryFormStore((store) => store.state.unit);
export const useSelectedCategory = () =>
  useInventoryFormStore((store) => store.state.selectedCategory);
export const useInventoryMedia = () =>
  useInventoryFormStore((store) => store.state.media);
