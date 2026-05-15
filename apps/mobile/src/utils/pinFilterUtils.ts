import type { PinFilters } from "@pin/contracts/entities";
import type {
  ActivePinStatusFilter,
  PinOwnershipFilter,
  PinPriorityFilter,
  RecurrenceFrequency,
} from "@pin/contracts/pins";
import type { ActiveFilter, DateRangeFilter } from "src/stores/filtersStore";

interface BuildApiFiltersParams {
  activeOwnershipFilter: PinOwnershipFilter;
  activeFilters: ActiveFilter[];
  selectedDepartmentIds?: string[];
  levelId?: string;
  dateRange?: DateRangeFilter;
  showGroups?: boolean;
}

const FREQUENCY_FILTER_MAP: Record<string, RecurrenceFrequency> = {
  RECURRING_HOURLY: "HOURLY",
  RECURRING_DAILY: "DAILY",
  RECURRING_WEEKLY: "WEEKLY",
  RECURRING_MONTHLY: "MONTHLY",
  RECURRING_BIWEEKLY: "BIWEEKLY",
  RECURRING_EVERY_3_MONTHS: "EVERY_3_MONTHS",
  RECURRING_EVERY_6_MONTHS: "EVERY_6_MONTHS",
  RECURRING_YEARLY: "YEARLY",
};

export function buildApiFilters(state: BuildApiFiltersParams): PinFilters {
  const filters: PinFilters = {
    ownership: state.activeOwnershipFilter,
  };

  if (state.showGroups) {
    filters.showGroups = true;
  }

  if (
    state.selectedDepartmentIds?.length &&
    state.activeOwnershipFilter !== "following"
  ) {
    filters.departmentIds = state.selectedDepartmentIds;
  }

  if (state.levelId) {
    filters.levelId = state.levelId;
  }

  for (const filter of state.activeFilters) {
    switch (filter) {
      case "TODO":
      case "IN_PROGRESS":
      case "BLOCKED":
      case "CANCELLED":
        filters.status = filter as ActivePinStatusFilter;
        break;
      case "PRIORITY":
      case "OVERDUE":
      case "DUE_SOON":
        filters.priority = filter as PinPriorityFilter;
        break;
      case "private":
        filters.isPrivate = true;
        break;
      case "paused":
        filters.isPaused = true;
        break;
      case "oneTime":
        filters.isOneTime = true;
        break;
      case "created":
        filters.isCreated = true;
        break;
      case "COMPLETE":
        filters.isCompleted = true;
        break;
      case "group":
        filters.groupsOnly = true;
        break;
      case "RECURRING_ALL":
        filters.isRecurring = true;
        break;
      case "RECURRING_HOURLY":
      case "RECURRING_DAILY":
      case "RECURRING_WEEKLY":
      case "RECURRING_MONTHLY":
      case "RECURRING_BIWEEKLY":
      case "RECURRING_EVERY_3_MONTHS":
      case "RECURRING_EVERY_6_MONTHS":
      case "RECURRING_YEARLY":
        filters.isRecurring = true;
        filters.recurrenceFrequency = FREQUENCY_FILTER_MAP[filter];
        break;
    }
  }

  if (state.dateRange?.from) {
    filters.createdAfter = state.dateRange.from;
  }
  if (state.dateRange?.to) {
    filters.createdBefore = state.dateRange.to;
  }

  return filters;
}
