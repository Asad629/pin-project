import type { Equipment, Media, PinGroup, User } from "@pin/contracts/entities";
import { DEFAULT_TIMEZONE } from "src/constants";
import type { CloneRecurrenceSettings } from "src/shared/recurringPins";
import { getNextQuarterHour } from "src/shared/recurringPins";
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";
import type { ChecklistItem, PinAssignee, PinLocation } from "./newPinStore";

export type EndCondition = "never" | "after_date" | "after_occurrences";

interface SeriesToggleVisibility {
  description: boolean;
  equipment: boolean;
  inventory: boolean;
  checklist: boolean;
  tags: boolean;
  group: boolean;
  followers: boolean;
  private: boolean;
}

interface NewSeriesState {
  title: string;
  description: string;
  assignee: PinAssignee | null;
  recurrence: CloneRecurrenceSettings;
  endCondition: EndCondition;
  endDate: string | null;
  endOccurrences: string;
  equipmentId: string | null;
  equipment: Equipment | null;
  inventoryId: string | null;
  media: Media[];
  location: PinLocation | null;
  checklistItems: ChecklistItem[];
  tags: string[];
  group: PinGroup | null;
  followers: User[];
  isPrivate: boolean;
  aiAssisted: boolean;
  aiModel: string | null;
  toggleVisibility: SeriesToggleVisibility;
}

interface NewSeriesActions {
  setTitle: (title: string) => void;
  setDescription: (description: string) => void;
  setAssignee: (assignee: PinAssignee | null) => void;
  setRecurrence: (updates: Partial<CloneRecurrenceSettings>) => void;
  setEndCondition: (condition: EndCondition) => void;
  setEndDate: (date: string | null) => void;
  setEndOccurrences: (count: string) => void;
  setEquipment: (equipment: Equipment | null) => void;
  setInventoryId: (id: string | null) => void;
  addMedia: (media: Media[]) => void;
  removeMedia: (removedMedia: Media) => void;
  setLocation: (location: PinLocation | null) => void;
  setChecklistItems: (items: ChecklistItem[]) => void;
  addChecklistItem: () => void;
  updateChecklistItem: (id: string, text: string) => void;
  removeChecklistItem: (id: string) => void;
  setTags: (tags: string[]) => void;
  setGroup: (group: PinGroup | null) => void;
  setFollowers: (followers: User[]) => void;
  setPrivateFlag: (isPrivate: boolean) => void;
  setAiAssisted: (aiAssisted: boolean, aiModel: string | null) => void;
  setToggleVisibility: (
    field: keyof SeriesToggleVisibility,
    visible: boolean,
  ) => void;
  resetState: () => void;
}

interface NewSeriesStore {
  state: NewSeriesState;
  actions: NewSeriesActions;
}

const getInitialState = (): NewSeriesState => ({
  title: "",
  description: "",
  assignee: null,
  recurrence: {
    frequency: "DAILY",
    time: getNextQuarterHour(),
    firstOccurrenceDate: null,
    daysToComplete: 0,
    hourlyStartTime: "09:00",
    hourlyEndTime: "17:00",
    endDateTime: null,
    timezone: DEFAULT_TIMEZONE,
  },
  endCondition: "never",
  endDate: null,
  endOccurrences: "",
  equipmentId: null,
  equipment: null,
  inventoryId: null,
  media: [],
  location: null,
  checklistItems: [],
  tags: [],
  group: null,
  followers: [],
  isPrivate: false,
  aiAssisted: false,
  aiModel: null,
  toggleVisibility: {
    description: false,
    equipment: false,
    inventory: false,
    checklist: false,
    tags: false,
    group: false,
    followers: false,
    private: false,
  },
});

export const useNewSeriesStore = create<NewSeriesStore>((set) => ({
  state: getInitialState(),
  actions: {
    setTitle: (title) => set((store) => ({ state: { ...store.state, title } })),

    setDescription: (description) =>
      set((store) => ({ state: { ...store.state, description } })),

    setAssignee: (assignee) =>
      set((store) => ({ state: { ...store.state, assignee } })),

    setRecurrence: (updates) =>
      set((store) => ({
        state: {
          ...store.state,
          recurrence: { ...store.state.recurrence, ...updates },
        },
      })),

    setEndCondition: (endCondition) =>
      set((store) => ({ state: { ...store.state, endCondition } })),

    setEndDate: (endDate) =>
      set((store) => ({ state: { ...store.state, endDate } })),

    setEndOccurrences: (endOccurrences) =>
      set((store) => ({ state: { ...store.state, endOccurrences } })),

    setEquipment: (equipment) =>
      set((store) => ({
        state: {
          ...store.state,
          equipment,
          equipmentId: equipment?.id || null,
        },
      })),

    setInventoryId: (inventoryId) =>
      set((store) => ({ state: { ...store.state, inventoryId } })),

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

    setLocation: (location) =>
      set((store) => ({ state: { ...store.state, location } })),

    setChecklistItems: (checklistItems) =>
      set((store) => ({ state: { ...store.state, checklistItems } })),

    addChecklistItem: () =>
      set((store) => ({
        state: {
          ...store.state,
          checklistItems: [
            ...store.state.checklistItems,
            { id: `series-${Date.now()}-${Math.random()}`, text: "" },
          ],
        },
      })),

    updateChecklistItem: (id, text) =>
      set((store) => ({
        state: {
          ...store.state,
          checklistItems: store.state.checklistItems.map((item) =>
            item.id === id ? { ...item, text } : item,
          ),
        },
      })),

    removeChecklistItem: (id) =>
      set((store) => ({
        state: {
          ...store.state,
          checklistItems: store.state.checklistItems.filter(
            (item) => item.id !== id,
          ),
        },
      })),

    setTags: (tags) => set((store) => ({ state: { ...store.state, tags } })),

    setGroup: (group) => set((store) => ({ state: { ...store.state, group } })),

    setFollowers: (followers) =>
      set((store) => ({ state: { ...store.state, followers } })),

    setPrivateFlag: (isPrivate) =>
      set((store) => ({ state: { ...store.state, isPrivate } })),

    setAiAssisted: (aiAssisted, aiModel) =>
      set((store) => ({
        state: { ...store.state, aiAssisted, aiModel },
      })),

    setToggleVisibility: (field, visible) =>
      set((store) => ({
        state: {
          ...store.state,
          toggleVisibility: {
            ...store.state.toggleVisibility,
            [field]: visible,
          },
        },
      })),

    resetState: () => set(() => ({ state: getInitialState() })),
  },
}));

export const useNewSeriesState = () =>
  useNewSeriesStore(useShallow((store) => store.state));
export const useNewSeriesActions = () =>
  useNewSeriesStore(useShallow((store) => store.actions));
