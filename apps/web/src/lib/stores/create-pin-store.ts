import type {
  CreateChecklistItem,
  CreatePinFormData,
  RecurrenceConfig,
} from "@/lib/forms/pin";
import type {
  Equipment,
  Inventory,
  PinGroup,
  User,
} from "@pin/contracts/entities";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useShallow } from "zustand/shallow";

interface CreatePinState extends CreatePinFormData {
  setTitle: (title: string) => void;
  setAssignee: (assignee: CreatePinFormData["assignee"]) => void;
  setLocation: (location: CreatePinFormData["location"]) => void;
  setDescription: (description: string) => void;
  toggleUrgent: () => void;
  togglePrivate: () => void;
  setDueDate: (date: Date | null) => void;
  setEquipment: (equipment: Equipment | null) => void;
  setInventory: (inventory: Inventory | null) => void;
  addChecklistItem: (text: string) => void;
  updateChecklistItem: (id: string, text: string) => void;
  removeChecklistItem: (id: string) => void;
  reorderChecklistItems: (items: CreateChecklistItem[]) => void;
  setTags: (tags: string[]) => void;
  setFollowers: (followers: User[]) => void;
  setGroup: (group: PinGroup | null) => void;
  setProjectId: (projectId: string | null) => void;
  setRecurrence: (config: RecurrenceConfig) => void;
  addMediaId: (id: string) => void;
  removeMediaId: (id: string) => void;
  reset: () => void;
  prefillFromParams: (
    params: URLSearchParams,
    data?: {
      equipment?: Equipment | null;
      location?: CreatePinFormData["location"] | null;
    },
  ) => void;
}

const DEFAULT_RECURRENCE: RecurrenceConfig = {
  enabled: false,
  frequency: "DAILY",
  time: "09:00",
  timezone:
    Intl.DateTimeFormat().resolvedOptions().timeZone || "America/New_York",
};

const INITIAL_STATE: Omit<CreatePinFormData, "recurrence"> & {
  recurrence: RecurrenceConfig;
} = {
  title: "",
  assignee: null,
  location: null,
  description: "",
  urgent: false,
  isPrivate: false,
  dueDate: null,
  equipment: null,
  inventory: null,
  checklistItems: [],
  tags: [],
  followers: [],
  group: null,
  projectId: null,
  recurrence: DEFAULT_RECURRENCE,
  mediaIds: [],
};

export const useCreatePinStore = create<CreatePinState>()(
  persist(
    (set, get) => ({
      ...INITIAL_STATE,

      setTitle: (title) => set({ title }),

      setAssignee: (assignee) => set({ assignee }),

      setLocation: (location) => set({ location }),

      setDescription: (description) => set({ description }),

      toggleUrgent: () => set((state) => ({ urgent: !state.urgent })),

      togglePrivate: () => set((state) => ({ isPrivate: !state.isPrivate })),

      setDueDate: (dueDate) => set({ dueDate }),

      setEquipment: (equipment) => set({ equipment }),

      setInventory: (inventory) => set({ inventory }),

      addChecklistItem: (text) => {
        const items = get().checklistItems;
        const newItem: CreateChecklistItem = {
          id: crypto.randomUUID(),
          text,
          position: items.length,
        };
        set({ checklistItems: [...items, newItem] });
      },

      updateChecklistItem: (id, text) =>
        set((state) => ({
          checklistItems: state.checklistItems.map((item) =>
            item.id === id ? { ...item, text } : item,
          ),
        })),

      removeChecklistItem: (id) =>
        set((state) => ({
          checklistItems: state.checklistItems
            .filter((item) => item.id !== id)
            .map((item, index) => ({ ...item, position: index })),
        })),

      reorderChecklistItems: (items) => set({ checklistItems: items }),

      setTags: (tags) => set({ tags }),

      setFollowers: (followers) => set({ followers }),

      setGroup: (group) => set({ group }),

      setProjectId: (projectId) => set({ projectId }),

      setRecurrence: (recurrence) => set({ recurrence }),

      addMediaId: (id) =>
        set((state) => ({ mediaIds: [...state.mediaIds, id] })),

      removeMediaId: (id) =>
        set((state) => ({
          mediaIds: state.mediaIds.filter((mediaId) => mediaId !== id),
        })),

      reset: () => set(INITIAL_STATE),

      prefillFromParams: (params, data) => {
        const updates: Partial<CreatePinFormData> = {};

        if (data?.equipment) {
          updates.equipment = data.equipment;
        }

        if (data?.location) {
          updates.location = data.location;
        } else {
          const coordinates = params.get("coordinates");
          const levelId = params.get("levelId");
          const mappedinLocationId = params.get("mappedinLocationId");

          if (coordinates && levelId) {
            updates.location = {
              coordinates,
              levelId,
              mappedinLocationId: mappedinLocationId || null,
            };
          }
        }

        const projectId = params.get("projectId");
        if (projectId) {
          updates.projectId = projectId;
        }

        if (Object.keys(updates).length > 0) {
          set(updates);
        }
      },
    }),
    {
      name: "create-pin",
    },
  ),
);

export const useCreatePinForm = () =>
  useCreatePinStore(
    useShallow((state) => ({
      title: state.title,
      assignee: state.assignee,
      location: state.location,
      description: state.description,
      urgent: state.urgent,
      isPrivate: state.isPrivate,
      dueDate: state.dueDate,
      equipment: state.equipment,
      inventory: state.inventory,
      checklistItems: state.checklistItems,
      tags: state.tags,
      followers: state.followers,
      group: state.group,
      projectId: state.projectId,
      recurrence: state.recurrence,
      mediaIds: state.mediaIds,
    })),
  );

export const useCreatePinActions = () =>
  useCreatePinStore(
    useShallow((state) => ({
      setTitle: state.setTitle,
      setAssignee: state.setAssignee,
      setLocation: state.setLocation,
      setDescription: state.setDescription,
      toggleUrgent: state.toggleUrgent,
      togglePrivate: state.togglePrivate,
      setDueDate: state.setDueDate,
      setEquipment: state.setEquipment,
      setInventory: state.setInventory,
      addChecklistItem: state.addChecklistItem,
      updateChecklistItem: state.updateChecklistItem,
      removeChecklistItem: state.removeChecklistItem,
      reorderChecklistItems: state.reorderChecklistItems,
      setTags: state.setTags,
      setFollowers: state.setFollowers,
      setGroup: state.setGroup,
      setProjectId: state.setProjectId,
      setRecurrence: state.setRecurrence,
      addMediaId: state.addMediaId,
      removeMediaId: state.removeMediaId,
      reset: state.reset,
      prefillFromParams: state.prefillFromParams,
    })),
  );
