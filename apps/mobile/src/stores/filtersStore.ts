import type { ColorPalette } from "shared/colors";
import { STATUS_OPTIONS_MAP } from "src/constants";
import { computeToggledFilters } from "src/utils/filterUtils";
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";

export type OwnershipFilter =
  | "assigned"
  | "unassigned"
  | "following"
  | "team"
  | "overview";
export type StatusFilter =
  | "TODO"
  | "IN_PROGRESS"
  | "BLOCKED"
  | "CANCELLED"
  | "COMPLETE";
export type PriorityFilter = "DUE_SOON" | "OVERDUE" | "PRIORITY";
export type OtherFilter =
  | "private"
  | "paused"
  | "oneTime"
  | "created"
  | "group";
export type RecurringFrequencyFilter =
  | "RECURRING_ALL"
  | "RECURRING_HOURLY"
  | "RECURRING_DAILY"
  | "RECURRING_WEEKLY"
  | "RECURRING_MONTHLY"
  | "RECURRING_BIWEEKLY"
  | "RECURRING_EVERY_3_MONTHS"
  | "RECURRING_EVERY_6_MONTHS"
  | "RECURRING_YEARLY";
export type ActiveFilter =
  | StatusFilter
  | PriorityFilter
  | OtherFilter
  | RecurringFrequencyFilter;
export type ViewMode = "map" | "list";

export const FILTER_LABELS: Record<OwnershipFilter | ActiveFilter, string> = {
  assigned: "My Pins",
  created: "Created",
  unassigned: "Unassigned",
  following: "Following",
  team: "Team",
  overview: "Overview",
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  BLOCKED: "Blocked",
  CANCELLED: "Cancelled",
  COMPLETE: "Completed",
  DUE_SOON: "Due Soon",
  OVERDUE: "Overdue",
  PRIORITY: "Priority",
  private: "Private",
  paused: "Paused",
  oneTime: "Non-recurring",
  group: "Groups",
  RECURRING_ALL: "All",
  RECURRING_HOURLY: "Hourly",
  RECURRING_DAILY: "Daily",
  RECURRING_WEEKLY: "Weekly",
  RECURRING_MONTHLY: "Monthly",
  RECURRING_BIWEEKLY: "Biweekly",
  RECURRING_EVERY_3_MONTHS: "Every 3 Months",
  RECURRING_EVERY_6_MONTHS: "Every 6 Months",
  RECURRING_YEARLY: "Yearly",
};

export const OWNERSHIP_OPTIONS = {
  ALL: [
    { value: "team" as const, label: "Team" },
    { value: "assigned" as const, label: "My Pins" },
    { value: "following" as const, label: "Following" },
  ],
  TEAMS: [
    { value: "assigned" as const, label: "My Pins" },
    { value: "following" as const, label: "Following" },
    { value: "team" as const, label: "Team" },
  ],
  OWN: [
    { value: "assigned" as const, label: "My Pins" },
    { value: "following" as const, label: "Following" },
  ],
} as const;

export const PRIORITY_OPTIONS = [
  { value: "DUE_SOON" as const, label: "Due Soon" },
  { value: "OVERDUE" as const, label: "Overdue" },
  { value: "PRIORITY" as const, label: "Priority" },
] as const;

export const STATUS_OPTIONS = [
  {
    value: "TODO" as const,
    label: "To Do",
    icon: STATUS_OPTIONS_MAP.TODO.icon,
    iconColor: STATUS_OPTIONS_MAP.TODO.textColor,
  },
  {
    value: "IN_PROGRESS" as const,
    label: "In Progress",
    icon: STATUS_OPTIONS_MAP.IN_PROGRESS.icon,
    iconColor: STATUS_OPTIONS_MAP.IN_PROGRESS.textColor,
  },
  {
    value: "BLOCKED" as const,
    label: "Blocked",
    icon: STATUS_OPTIONS_MAP.BLOCKED.icon,
    iconColor: STATUS_OPTIONS_MAP.BLOCKED.textColor,
  },
  {
    value: "CANCELLED" as const,
    label: "Cancelled",
    icon: STATUS_OPTIONS_MAP.CANCELLED.icon,
    iconColor: STATUS_OPTIONS_MAP.CANCELLED.textColor,
  },
  {
    value: "COMPLETE" as const,
    label: "Completed",
    icon: STATUS_OPTIONS_MAP.COMPLETE.icon,
    iconColor: STATUS_OPTIONS_MAP.COMPLETE.textColor,
  },
] as const;

export const getOtherOptions = (colors: ColorPalette) =>
  [
    {
      value: "created" as const,
      label: "Created",
      icon: "edit-3",
      iconColor: colors.gray.medium,
    },
    {
      value: "private" as const,
      label: "Private",
      icon: "lock",
      iconColor: colors.gray.darkest,
    },
    {
      value: "paused" as const,
      label: "Paused",
      icon: "pause-circle",
      iconColor: colors.orange.medium,
    },
    { value: "oneTime" as const, label: "Non-recurring" },
    {
      value: "group" as const,
      label: "Groups",
      icon: "layers",
      iconColor: colors.blue.medium,
    },
  ] as const;

export const OTHER_OPTIONS = getOtherOptions({
  gray: { medium: "#8E8E93", darkest: "#1E1F21" },
  orange: { medium: "#F97316" },
  blue: { medium: "#0073FF" },
} as ColorPalette);

export const RECURRING_FREQUENCY_OPTIONS = [
  { value: "RECURRING_ALL" as const, label: "All" },
  { value: "RECURRING_HOURLY" as const, label: "Hourly" },
  { value: "RECURRING_DAILY" as const, label: "Daily" },
  { value: "RECURRING_WEEKLY" as const, label: "Weekly" },
  { value: "RECURRING_MONTHLY" as const, label: "Monthly" },
  { value: "RECURRING_BIWEEKLY" as const, label: "Biweekly" },
  { value: "RECURRING_EVERY_3_MONTHS" as const, label: "Every 3 Months" },
  { value: "RECURRING_EVERY_6_MONTHS" as const, label: "Every 6 Months" },
  { value: "RECURRING_YEARLY" as const, label: "Yearly" },
] as const;

const isOwnershipFilter = (filter: string): filter is OwnershipFilter => {
  return (
    filter === "assigned" ||
    filter === "unassigned" ||
    filter === "following" ||
    filter === "team" ||
    filter === "overview"
  );
};

export interface DateRangeFilter {
  from: string | null;
  to: string | null;
}

interface FiltersStore {
  activeOwnershipFilter: OwnershipFilter;
  activeFilters: ActiveFilter[];
  viewMode: ViewMode;
  dateRange: DateRangeFilter;

  actions: {
    setActiveOwnershipFilter: (filter: OwnershipFilter) => void;
    toggleFilter: (filter: ActiveFilter) => void;
    clearAllFilters: () => void;
    reset: () => void;
    initializeDefaultFilter: (scope: "OWN" | "TEAMS" | "ALL") => void;
    setViewMode: (mode: ViewMode) => void;
    setDateRange: (dateRange: DateRangeFilter) => void;
    clearDateRange: () => void;
  };
}

const useFiltersStore = create<FiltersStore>((set) => ({
  activeOwnershipFilter: "assigned",
  activeFilters: [],
  viewMode: "list",
  dateRange: { from: null, to: null },

  actions: {
    setActiveOwnershipFilter: (filter: OwnershipFilter) =>
      set({ activeOwnershipFilter: filter }),

    toggleFilter: (filter: ActiveFilter) =>
      set((state) => ({
        activeFilters: computeToggledFilters(state.activeFilters, filter),
      })),

    clearAllFilters: () =>
      set({ activeFilters: [], dateRange: { from: null, to: null } }),

    reset: () =>
      set({
        activeOwnershipFilter: "assigned",
        activeFilters: [],
        viewMode: "list",
        dateRange: { from: null, to: null },
      }),

    initializeDefaultFilter: (scope: "OWN" | "TEAMS" | "ALL") =>
      set({
        activeOwnershipFilter: scope === "ALL" ? "team" : "assigned",
      }),

    setViewMode: (mode: ViewMode) => set({ viewMode: mode }),

    setDateRange: (dateRange: DateRangeFilter) => set({ dateRange }),

    clearDateRange: () => set({ dateRange: { from: null, to: null } }),
  },
}));

export const useActiveFilters = () =>
  useFiltersStore(useShallow((state) => state.activeFilters));

export const useActiveOwnershipFilter = () =>
  useFiltersStore((state) => state.activeOwnershipFilter);

export const useActiveFiltersExcludingOwnership = () => {
  const activeFilters = useFiltersStore(
    useShallow((state) => state.activeFilters),
  );
  return activeFilters.filter((f) => !isOwnershipFilter(f));
};

export const useHasActiveFilters = () => {
  const activeFilters = useFiltersStore(
    useShallow((state) => state.activeFilters),
  );
  const dateRange = useFiltersStore(useShallow((state) => state.dateRange));
  const hasAnyDate = dateRange.from !== null || dateRange.to !== null;
  return (
    activeFilters.filter((f) => !isOwnershipFilter(f)).length > 0 || hasAnyDate
  );
};

export const useActiveFilterCount = () => {
  const activeFilters = useFiltersStore(
    useShallow((state) => state.activeFilters),
  );
  const dateRange = useFiltersStore(useShallow((state) => state.dateRange));
  const hasAnyDate = dateRange.from !== null || dateRange.to !== null;
  return (
    activeFilters.filter((f) => !isOwnershipFilter(f)).length +
    (hasAnyDate ? 1 : 0)
  );
};

export const useDateRange = () =>
  useFiltersStore(useShallow((state) => state.dateRange));

export const useFiltersActions = () =>
  useFiltersStore(useShallow((state) => state.actions));

export const useViewMode = () => useFiltersStore((state) => state.viewMode);

export { useFiltersStore };
