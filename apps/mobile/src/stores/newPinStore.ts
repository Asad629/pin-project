import dayjs from "dayjs";
import { DEFAULT_TIMEZONE } from "src/constants";
import { getNextQuarterHour } from "src/shared/recurringPins";
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";

import type {
  Department,
  Media,
  PinGroup,
  User,
} from "@pin/contracts/entities";
import type { RecurrenceFrequency } from "@pin/contracts/pins";
import type { BaseRecurrenceSettings } from "src/shared/recurringPins";

export interface ChecklistItem {
  id: string;
  text: string;
}

export interface PinAssignee {
  department?: Department;
  user?: User;
  assignedToDepartment: Department;
}

export interface PinLocation {
  coordinates: string;
  levelId: string | null;
  mappedinLocationId: string | null;
  locationName: string | null;
}

interface DueDateTime {
  datetime: string | null;
}

export interface RecurrenceSettings extends BaseRecurrenceSettings {
  enabled: boolean;
  frequency: RecurrenceFrequency;
  day?: string; // Day of the week for WEEKLY frequency (e.g., "Mon", "Tue")
}

export interface ToggleVisibility {
  description: boolean;
  media: boolean;
  equipment: boolean;
  inventory: boolean;
  project: boolean;
  checklist: boolean;
  tags: boolean;
  group: boolean;
  dueDate: boolean;
  private: boolean;
}

interface NewPinState {
  assignee: PinAssignee | null;
  isPrivate: boolean;
  isHighPriority: boolean;
  dueDateTime: DueDateTime;
  media: Media[];
  title: string;
  description: string;
  equipmentId: string | null;
  inventoryId: string | null;
  projectId: string | null;
  location: PinLocation | null;
  checklistItems: ChecklistItem[];
  recurrence: RecurrenceSettings;
  followers: User[];
  tags?: string[];
  group: PinGroup | null;
  aiAssisted: boolean;
  aiModel: string | null;
  toggleVisibility: ToggleVisibility;
}

interface NewPinActions {
  setAssignee: (assignee: PinAssignee | null) => void;
  setPrivateFlag: (isPrivate: boolean) => void;
  setIsHighPriority: (isHighPriority: boolean) => void;
  setPinDueDateTime: (dueDateTime: DueDateTime | null) => void;
  addMedia: (media: Media[]) => void;
  removeMedia: (removedMedia: Media) => void;
  setTitle: (title: string) => void;
  setDescription: (description: string) => void;
  setEquipmentId: (equipmentId: string | null) => void;
  setInventoryId: (inventoryId: string | null) => void;
  setProjectId: (projectId: string | null) => void;
  setLocation: (location: PinLocation | null) => void;
  setChecklistItems: (items: ChecklistItem[]) => void;
  setRecurrence: (recurrence: Partial<RecurrenceSettings>) => void;
  setFollowers: (followers: User[]) => void;
  setTags: (tags: string[]) => void;
  setGroup: (group: PinGroup | null) => void;
  setAiAssisted: (aiAssisted: boolean, aiModel: string | null) => void;
  setToggleVisibility: (
    field: keyof ToggleVisibility,
    visible: boolean,
  ) => void;
  resetPinState: () => void;
}

interface NewPinStore {
  state: NewPinState;
  actions: NewPinActions;
}

const getInitialState = (): NewPinState => ({
  assignee: null,
  isPrivate: false,
  isHighPriority: false,
  dueDateTime: {
    datetime: null,
  },
  media: [],
  title: "",
  description: "",
  equipmentId: null,
  inventoryId: null,
  projectId: null,
  location: null,
  checklistItems: [],
  recurrence: {
    enabled: false,
    frequency: "DAILY",
    time: getNextQuarterHour(),
    day: "Mon",
    firstOccurrenceDate: null,
    daysToComplete: 0,
    hourlyStartTime: "09:00",
    hourlyEndTime: "17:00",
    timezone: DEFAULT_TIMEZONE,
    endDateTime: null,
  },
  followers: [],
  tags: [],
  group: null,
  aiAssisted: false,
  aiModel: null,
  toggleVisibility: {
    description: false,
    media: false,
    equipment: false,
    inventory: false,
    project: false,
    checklist: false,
    tags: false,
    group: false,
    dueDate: false,
    private: false,
  },
});

export const useNewPinStore = create<NewPinStore>((set) => ({
  state: getInitialState(),
  actions: {
    setAssignee: (assignee) =>
      set((store) => ({
        state: { ...store.state, assignee },
      })),
    setPrivateFlag: (isPrivate) =>
      set((store) => ({
        state: { ...store.state, isPrivate },
      })),
    setIsHighPriority: (isHighPriority) =>
      set((store) => ({
        state: { ...store.state, isHighPriority },
      })),
    setPinDueDateTime: (dueDateTime) =>
      set((store) => ({
        state: {
          ...store.state,
          dueDateTime: dueDateTime ?? {
            datetime: null,
          },
        },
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
    setTitle: (title) =>
      set((store) => ({
        state: { ...store.state, title },
      })),
    setDescription: (description) =>
      set((store) => ({
        state: { ...store.state, description },
      })),
    setEquipmentId: (equipmentId) =>
      set((store) => ({
        state: { ...store.state, equipmentId },
      })),
    setInventoryId: (inventoryId) =>
      set((store) => ({
        state: { ...store.state, inventoryId },
      })),
    setProjectId: (projectId) =>
      set((store) => ({
        state: { ...store.state, projectId },
      })),
    setLocation: (location) =>
      set((store) => ({
        state: { ...store.state, location },
      })),
    setChecklistItems: (items) =>
      set((store) => ({
        state: { ...store.state, checklistItems: items },
      })),
    setRecurrence: (recurrence) =>
      set((store) => ({
        state: {
          ...store.state,
          recurrence: {
            ...store.state.recurrence,
            ...recurrence,
          },
        },
      })),
    setFollowers: (followers) =>
      set((store) => ({
        state: { ...store.state, followers },
      })),
    setTags: (tags) => {
      set((store) => ({
        state: { ...store.state, tags },
      }));
    },
    setGroup: (group) =>
      set((store) => ({
        state: { ...store.state, group },
      })),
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
    resetPinState: () =>
      set(() => ({
        state: getInitialState(),
      })),
  },
}));

// Selectors
export const useNewPinState = () =>
  useNewPinStore(useShallow((store) => store.state));
export const useNewPinActions = () =>
  useNewPinStore(useShallow((store) => store.actions));

// Individual state selectors
export const useAssignee = () =>
  useNewPinStore((store) => store.state.assignee);
export const useIsPrivate = () =>
  useNewPinStore((store) => store.state.isPrivate);
export const useIsHighPriority = () =>
  useNewPinStore((store) => store.state.isHighPriority);
export const usePinDueDateTime = () =>
  useNewPinStore((store) => store.state.dueDateTime);
export const usePinDueDateString = () =>
  useNewPinStore((store) => {
    const dueDateTime = store.state.dueDateTime;
    return dueDateTime?.datetime
      ? dayjs(dueDateTime.datetime).format("YYYY-MM-DD")
      : null;
  });
export const usePinMedia = () => useNewPinStore((store) => store.state.media);
export const useTitle = () => useNewPinStore((store) => store.state.title);
export const useDescription = () =>
  useNewPinStore((store) => store.state.description);
export const useEquipmentId = () =>
  useNewPinStore((store) => store.state.equipmentId);
export const useInventoryId = () =>
  useNewPinStore((store) => store.state.inventoryId);
export const useProjectId = () =>
  useNewPinStore((store) => store.state.projectId);
export const usePinLocation = () =>
  useNewPinStore((store) => store.state.location);
export const useChecklistItems = () =>
  useNewPinStore((store) => store.state.checklistItems);
export const useChecklistCount = () =>
  useNewPinStore((store) => store.state.checklistItems.length);
export const useRecurrence = () =>
  useNewPinStore((store) => store.state.recurrence);
export const useFollowers = () =>
  useNewPinStore((store) => store.state.followers);
export const useTags = () => useNewPinStore((store) => store.state.tags);
export const useGroup = () => useNewPinStore((store) => store.state.group);
export const useAiAssisted = () =>
  useNewPinStore((store) => store.state.aiAssisted);
export const useAiModel = () => useNewPinStore((store) => store.state.aiModel);
export const useToggleVisibility = () =>
  useNewPinStore((store) => store.state.toggleVisibility);
