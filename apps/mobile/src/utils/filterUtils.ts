import type {
  ActiveFilter,
  PriorityFilter,
  RecurringFrequencyFilter,
  StatusFilter,
} from "src/stores/filtersStore";

export const STATUS_FILTERS: StatusFilter[] = [
  "TODO",
  "IN_PROGRESS",
  "BLOCKED",
  "CANCELLED",
  "COMPLETE",
];

export const PRIORITY_FILTERS: PriorityFilter[] = [
  "DUE_SOON",
  "OVERDUE",
  "PRIORITY",
];

export const RECURRING_FREQUENCY_FILTERS: RecurringFrequencyFilter[] = [
  "RECURRING_ALL",
  "RECURRING_HOURLY",
  "RECURRING_DAILY",
  "RECURRING_WEEKLY",
  "RECURRING_MONTHLY",
  "RECURRING_BIWEEKLY",
  "RECURRING_EVERY_3_MONTHS",
  "RECURRING_EVERY_6_MONTHS",
  "RECURRING_YEARLY",
];

export function computeToggledFilters(
  currentFilters: ActiveFilter[],
  filterToToggle: ActiveFilter,
): ActiveFilter[] {
  const isCurrentlyActive = currentFilters.includes(filterToToggle);

  if (isCurrentlyActive) {
    return currentFilters.filter((f) => f !== filterToToggle);
  }

  const isStatusFilter = STATUS_FILTERS.includes(
    filterToToggle as StatusFilter,
  );
  const isPriorityFilter = PRIORITY_FILTERS.includes(
    filterToToggle as PriorityFilter,
  );
  const isRecurringFrequencyFilter = RECURRING_FREQUENCY_FILTERS.includes(
    filterToToggle as RecurringFrequencyFilter,
  );
  const isNonRecurringFilter = filterToToggle === "oneTime";

  if (isStatusFilter) {
    const withoutStatus = currentFilters.filter(
      (f) => !STATUS_FILTERS.includes(f as StatusFilter),
    );
    return [...withoutStatus, filterToToggle];
  }

  if (isPriorityFilter) {
    const withoutPriority = currentFilters.filter(
      (f) => !PRIORITY_FILTERS.includes(f as PriorityFilter),
    );
    return [...withoutPriority, filterToToggle];
  }

  if (isRecurringFrequencyFilter) {
    const withoutRecurringFrequencyAndOneTime = currentFilters.filter(
      (f) =>
        !RECURRING_FREQUENCY_FILTERS.includes(f as RecurringFrequencyFilter) &&
        f !== "oneTime",
    );
    return [...withoutRecurringFrequencyAndOneTime, filterToToggle];
  }

  if (isNonRecurringFilter) {
    const withoutRecurringFrequency = currentFilters.filter(
      (f) =>
        !RECURRING_FREQUENCY_FILTERS.includes(f as RecurringFrequencyFilter),
    );
    return [...withoutRecurringFrequency, filterToToggle];
  }

  return [...currentFilters, filterToToggle];
}
