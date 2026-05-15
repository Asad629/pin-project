import type {
  Department,
  Equipment,
  Pin,
  RecurringSeries,
  User,
} from "@pin/contracts/entities";
import type { RecurrenceFrequency } from "@pin/contracts/pins";
import { recurrenceFrequencyValues } from "@pin/contracts/pins/values";
import dayjs from "dayjs";
import { DEFAULT_TIMEZONE } from "src/constants";
import type { CloneRecurrenceSettings } from "src/shared/recurringPins";
import { getNextQuarterHour } from "src/shared/recurringPins";
import { getFullName } from "src/shared/utils/name";
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";

export { type CloneRecurrenceSettings } from "src/shared/recurringPins";

const STANDARD_FREQUENCIES = new Set<RecurrenceFrequency>(
  recurrenceFrequencyValues,
);

export interface CloneChecklistItem {
  id: string;
  text: string;
}

export interface CloneLocationData {
  coordinates?: string;
  locationName?: string;
  mappedinLocationId?: string;
  levelId?: string;
  levelName?: string;
}

export interface CloneAssignee {
  userId?: string;
  userName?: string;
  departmentId?: string;
  departmentName?: string;
  user?: User | null;
  department?: Department | null;
}

interface CloneSeriesState {
  isVisible: boolean;
  sourcePin: Pin | null;
  sourceRecurrenceId: string | null;

  // Form fields
  pinName: string;
  location: CloneLocationData | null;
  equipmentId: string | null;
  equipment: Equipment | null;
  assignee: CloneAssignee | null;
  recurrence: CloneRecurrenceSettings;
  checklistItems: CloneChecklistItem[];
}

interface CloneSeriesActions {
  openModal: (pin: Pin) => void;
  openModalFromSeries: (series: RecurringSeries) => void;
  closeModal: () => void;
  setPinName: (name: string) => void;
  setLocation: (location: CloneLocationData | null) => void;
  setEquipment: (equipment: Equipment | null) => void;
  setAssignee: (assignee: CloneAssignee | null) => void;
  setRecurrence: (recurrence: Partial<CloneRecurrenceSettings>) => void;
  setChecklistItems: (items: CloneChecklistItem[]) => void;
  addChecklistItem: () => void;
  updateChecklistItem: (id: string, text: string) => void;
  removeChecklistItem: (id: string) => void;
  resetState: () => void;
}

interface CloneSeriesStore {
  state: CloneSeriesState;
  actions: CloneSeriesActions;
}

const getInitialState = (): CloneSeriesState => ({
  isVisible: false,
  sourcePin: null,
  sourceRecurrenceId: null,
  pinName: "",
  location: null,
  equipmentId: null,
  equipment: null,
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
  checklistItems: [],
});

const initializeFromPin = (pin: Pin): CloneSeriesState => {
  const recurrenceData = pin.recurrence;

  const location: CloneLocationData | null = pin.location
    ? {
        locationName: pin.location.name,
        mappedinLocationId: pin.location.mappedinLocationId,
        levelId: pin.levelId,
        coordinates: pin.coordinates,
      }
    : pin.coordinates
      ? {
          coordinates: pin.coordinates,
          levelId: pin.levelId,
        }
      : null;

  const assignee: CloneAssignee | null = pin.assignee
    ? {
        userId: pin.assignee.id,
        userName: getFullName(pin.assignee),
        departmentId: pin.assignee.departments?.[0]?.id,
        departmentName: pin.assignee.departments?.[0]?.name,
        user: pin.assignee,
        department: pin.assignee.departments?.[0] || pin.department,
      }
    : {
        departmentId: pin.departmentId,
        departmentName: pin.department?.name,
        user: null,
        department: pin.department,
      };

  const sourceFrequency = recurrenceData?.frequency;
  const frequency: RecurrenceFrequency =
    sourceFrequency &&
    STANDARD_FREQUENCIES.has(sourceFrequency as RecurrenceFrequency)
      ? (sourceFrequency as RecurrenceFrequency)
      : "DAILY";

  const firstOccurrenceDate = recurrenceData?.nextOccurrence
    ? dayjs(recurrenceData.nextOccurrence).startOf("day").toISOString()
    : dayjs().startOf("day").toISOString();

  const daysToComplete = recurrenceData?.daysToComplete ?? 0;

  const hourlyStartTime = recurrenceData?.hourlyStartTime ?? "09:00";
  const hourlyEndTime = recurrenceData?.hourlyEndTime ?? "17:00";

  const recurrence: CloneRecurrenceSettings = {
    frequency,
    time: recurrenceData?.timeOfDay || getNextQuarterHour(),
    firstOccurrenceDate,
    daysToComplete,
    hourlyStartTime,
    hourlyEndTime,
    endDateTime: null,
    timezone: recurrenceData?.timezone || DEFAULT_TIMEZONE,
  };

  const checklistItems: CloneChecklistItem[] =
    pin.checklistItems?.map((item, index) => ({
      id: `clone-${Date.now()}-${index}`,
      text: item.text,
    })) || [];

  return {
    isVisible: true,
    sourcePin: pin,
    sourceRecurrenceId: pin.recurrence?.id || null,
    pinName: `${pin.title} (Clone)`,
    location,
    equipmentId: pin.equipment?.id || null,
    equipment: pin.equipment || null,
    assignee,
    recurrence,
    checklistItems,
  };
};

const initializeFromSeries = (series: RecurringSeries): CloneSeriesState => {
  const location: CloneLocationData | null = series.location
    ? {
        locationName: series.location.name,
        mappedinLocationId: (series.location as any).mappedinLocationId,
        levelId: (series as any).levelId,
      }
    : null;

  const assignee: CloneAssignee | null = series.assignee
    ? {
        userId: series.assignee.id,
        userName: getFullName(series.assignee),
        departmentId: series.assignee.departments?.[0]?.id,
        departmentName: series.assignee.departments?.[0]?.name,
        user: series.assignee as any,
        department: series.assignee.departments?.[0] as any,
      }
    : series.department
      ? {
          departmentId: series.department.id,
          departmentName: series.department.name,
          department: series.department as any,
        }
      : null;

  const sourceFrequency = series.frequency;
  const frequency: RecurrenceFrequency =
    sourceFrequency &&
    STANDARD_FREQUENCIES.has(sourceFrequency as RecurrenceFrequency)
      ? (sourceFrequency as RecurrenceFrequency)
      : "DAILY";

  const firstOccurrenceDate = series.nextOccurrence
    ? dayjs(series.nextOccurrence).startOf("day").toISOString()
    : dayjs().startOf("day").toISOString();

  const recurrence: CloneRecurrenceSettings = {
    frequency,
    time: series.timeOfDay || getNextQuarterHour(),
    firstOccurrenceDate,
    daysToComplete: series.daysToComplete ?? 0,
    hourlyStartTime: series.hourlyStartTime ?? "09:00",
    hourlyEndTime: series.hourlyEndTime ?? "17:00",
    endDateTime: null,
    timezone: series.timezone || DEFAULT_TIMEZONE,
  };

  const checklistItems: CloneChecklistItem[] =
    series.checklistItems?.map((item, index) => ({
      id: `clone-${Date.now()}-${index}`,
      text: item.text,
    })) || [];

  return {
    isVisible: true,
    sourcePin: null,
    sourceRecurrenceId: series.id,
    pinName: `${series.title} (Clone)`,
    location,
    equipmentId: series.equipmentId || null,
    equipment: null,
    assignee,
    recurrence,
    checklistItems,
  };
};

export const useCloneSeriesStore = create<CloneSeriesStore>((set) => ({
  state: getInitialState(),
  actions: {
    openModal: (pin: Pin) =>
      set(() => ({
        state: initializeFromPin(pin),
      })),

    openModalFromSeries: (series: RecurringSeries) =>
      set(() => ({
        state: initializeFromSeries(series),
      })),

    closeModal: () =>
      set(() => ({
        state: getInitialState(),
      })),

    setPinName: (pinName: string) =>
      set((store) => ({
        state: { ...store.state, pinName },
      })),

    setLocation: (location: CloneLocationData | null) =>
      set((store) => ({
        state: { ...store.state, location },
      })),

    setEquipment: (equipment: Equipment | null) =>
      set((store) => ({
        state: {
          ...store.state,
          equipment,
          equipmentId: equipment?.id || null,
        },
      })),

    setAssignee: (assignee: CloneAssignee | null) =>
      set((store) => ({
        state: { ...store.state, assignee },
      })),

    setRecurrence: (recurrence: Partial<CloneRecurrenceSettings>) =>
      set((store) => ({
        state: {
          ...store.state,
          recurrence: {
            ...store.state.recurrence,
            ...recurrence,
          },
        },
      })),

    setChecklistItems: (checklistItems: CloneChecklistItem[]) =>
      set((store) => ({
        state: { ...store.state, checklistItems },
      })),

    addChecklistItem: () =>
      set((store) => ({
        state: {
          ...store.state,
          checklistItems: [
            ...store.state.checklistItems,
            { id: `clone-${Date.now()}-${Math.random()}`, text: "" },
          ],
        },
      })),

    updateChecklistItem: (id: string, text: string) =>
      set((store) => ({
        state: {
          ...store.state,
          checklistItems: store.state.checklistItems.map((item) =>
            item.id === id ? { ...item, text } : item,
          ),
        },
      })),

    removeChecklistItem: (id: string) =>
      set((store) => ({
        state: {
          ...store.state,
          checklistItems: store.state.checklistItems.filter(
            (item) => item.id !== id,
          ),
        },
      })),

    resetState: () =>
      set(() => ({
        state: getInitialState(),
      })),
  },
}));

export const useCloneSeriesState = () =>
  useCloneSeriesStore(useShallow((store) => store.state));
export const useCloneSeriesActions = () =>
  useCloneSeriesStore(useShallow((store) => store.actions));
