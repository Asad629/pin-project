import type {
  Department,
  InventoryCategory,
  Media,
  Supplier,
} from "@pin/contracts/entities";
import { create } from "zustand";

export interface InventoryLocation {
  coordinates: string;
  levelId: string;
  mappedinLocationId?: string | null;
  locationName?: string;
}

interface CreateInventoryState {
  name: string;
  internalId: string;
  physicalLocation: string;
  quantityOnHand: string;
  minThreshold: string;
  maxQuantityOnHand: string;
  unit: string;
  costPerUnit: string;
  selectedCategory: InventoryCategory | null;
  selectedSupplier: Supplier | null;
  selectedDepartment: Department | null;
  location: InventoryLocation | null;
  media: Media[];
}

interface CreateInventoryActions {
  setName: (name: string) => void;
  setInternalId: (internalId: string) => void;
  setPhysicalLocation: (physicalLocation: string) => void;
  setQuantityOnHand: (qty: string) => void;
  setMinThreshold: (min: string) => void;
  setMaxQuantityOnHand: (max: string) => void;
  setUnit: (unit: string) => void;
  setCostPerUnit: (cost: string) => void;
  setSelectedCategory: (category: InventoryCategory | null) => void;
  setSelectedSupplier: (supplier: Supplier | null) => void;
  setSelectedDepartment: (department: Department | null) => void;
  setLocation: (location: InventoryLocation | null) => void;
  addMedia: (media: Media[]) => void;
  removeMedia: (removedMedia: Media) => void;
  reset: () => void;
}

interface CreateInventoryStore {
  state: CreateInventoryState;
  actions: CreateInventoryActions;
}

const initialState: CreateInventoryState = {
  name: "",
  internalId: "",
  physicalLocation: "",
  quantityOnHand: "",
  minThreshold: "",
  maxQuantityOnHand: "",
  unit: "",
  costPerUnit: "",
  selectedCategory: null,
  selectedSupplier: null,
  selectedDepartment: null,
  location: null,
  media: [],
};

export const useCreateInventoryStoreInternal = create<CreateInventoryStore>(
  (set) => ({
    state: initialState,
    actions: {
      setName: (name) =>
        set((store) => ({
          state: { ...store.state, name },
        })),
      setInternalId: (internalId) =>
        set((store) => ({
          state: { ...store.state, internalId },
        })),
      setPhysicalLocation: (physicalLocation) =>
        set((store) => ({
          state: { ...store.state, physicalLocation },
        })),
      setQuantityOnHand: (quantityOnHand) =>
        set((store) => ({
          state: { ...store.state, quantityOnHand },
        })),
      setMinThreshold: (minThreshold) =>
        set((store) => ({
          state: { ...store.state, minThreshold },
        })),
      setMaxQuantityOnHand: (maxQuantityOnHand) =>
        set((store) => ({
          state: { ...store.state, maxQuantityOnHand },
        })),
      setUnit: (unit) =>
        set((store) => ({
          state: { ...store.state, unit },
        })),
      setCostPerUnit: (costPerUnit) =>
        set((store) => ({
          state: { ...store.state, costPerUnit },
        })),
      setSelectedCategory: (selectedCategory) =>
        set((store) => ({
          state: { ...store.state, selectedCategory },
        })),
      setSelectedSupplier: (selectedSupplier) =>
        set((store) => ({
          state: { ...store.state, selectedSupplier },
        })),
      setSelectedDepartment: (selectedDepartment) =>
        set((store) => ({
          state: { ...store.state, selectedDepartment },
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
          state: { ...initialState, media: [] },
        })),
    },
  }),
);

export const useCreateInventoryStore = () =>
  useCreateInventoryStoreInternal((store) => store.state);
export const useCreateInventoryActions = () =>
  useCreateInventoryStoreInternal((store) => store.actions);
