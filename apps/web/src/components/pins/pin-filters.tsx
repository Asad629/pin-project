"use client";

import { ClearFiltersButton } from "@/components/shared/clear-filters-button";
import {
  DateRangeFilter,
  DepartmentFilterSection,
  FilterChip,
  FilterSection,
  FrequencyFilterSection,
} from "@/components/shared/filters";
import { useDepartments } from "@/components/teams/hooks/use-departments";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Spinner } from "@/components/ui/spinner";
import { useScope } from "@/hooks/use-auth-access";
import Colors from "@/lib/colors";
import { cn } from "@/lib/utils";
import type { PinFilters as PinFiltersType } from "@pin/contracts/entities";
import type {
  ActivePinStatusFilter,
  OwnershipCounts,
  PinOwnershipFilter,
  PinPriorityFilter,
  RecurrenceFrequency,
} from "@pin/contracts/pins";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Circle,
  Edit3,
  Layers,
  Lock,
  Pause,
  SlidersHorizontal,
  XCircle,
} from "lucide-react";
import { useMemo } from "react";

const OWNERSHIP_OPTIONS: { value: PinOwnershipFilter; label: string }[] = [
  { value: "assigned", label: "My Pins" },
  { value: "following", label: "Following" },
  { value: "unassigned", label: "Unassigned" },
  { value: "team", label: "Team" },
  { value: "overview", label: "Overview" },
];

const STATUS_OPTIONS: {
  value: ActivePinStatusFilter | "COMPLETE";
  label: string;
  icon: React.ReactNode;
  iconColor: string;
}[] = [
  {
    value: "TODO",
    label: "To Do",
    icon: <Circle className="h-3.5 w-3.5" />,
    iconColor: Colors.gray.medium,
  },
  {
    value: "IN_PROGRESS",
    label: "In Progress",
    icon: <Spinner className="h-3.5 w-3.5" />,
    iconColor: Colors.blue.medium,
  },
  {
    value: "BLOCKED",
    label: "Blocked",
    icon: <AlertTriangle className="h-3.5 w-3.5" />,
    iconColor: Colors.yellow.medium,
  },
  {
    value: "CANCELLED",
    label: "Cancelled",
    icon: <XCircle className="h-3.5 w-3.5" />,
    iconColor: Colors.red.medium,
  },
  {
    value: "COMPLETE",
    label: "Completed",
    icon: <CheckCircle2 className="h-3.5 w-3.5" />,
    iconColor: Colors.green.medium,
  },
];

const PRIORITY_OPTIONS: { value: PinPriorityFilter; label: string }[] = [
  { value: "DUE_SOON", label: "Due Soon" },
  { value: "OVERDUE", label: "Overdue" },
  { value: "PRIORITY", label: "Priority" },
];

type OtherFilterKey =
  | "isCreated"
  | "isPrivate"
  | "isOneTime"
  | "isPaused"
  | "groupsOnly";

const OTHER_OPTIONS: {
  value: OtherFilterKey;
  label: string;
  icon?: React.ReactNode;
  iconColor?: string;
}[] = [
  {
    value: "isCreated",
    label: "Created",
    icon: <Edit3 className="h-3.5 w-3.5" />,
    iconColor: Colors.gray.medium,
  },
  {
    value: "isPrivate",
    label: "Private",
    icon: <Lock className="h-3.5 w-3.5" />,
    iconColor: Colors.gray.darkest,
  },
  { value: "isOneTime", label: "Non-recurring" },
  {
    value: "isPaused",
    label: "Paused",
    icon: <Pause className="h-3.5 w-3.5" />,
    iconColor: Colors.yellow.medium,
  },
  {
    value: "groupsOnly",
    label: "Groups",
    icon: <Layers className="h-3.5 w-3.5" />,
    iconColor: Colors.blue.medium,
  },
];

interface PinFiltersProps {
  filters: Partial<PinFiltersType>;
  onFiltersChange: (filters: Partial<PinFiltersType>) => void;
  showGroupsFilter?: boolean;
  defaultOwnership?: PinOwnershipFilter;
  accessibleDepartmentIds?: string[];
  ownershipCounts?: OwnershipCounts;
  isLoadingCounts?: boolean;
}

export function PinFilters({
  filters,
  onFiltersChange,
  showGroupsFilter = true,
  defaultOwnership = "assigned",
  accessibleDepartmentIds,
  ownershipCounts,
  isLoadingCounts = false,
}: PinFiltersProps) {
  const { data: departments = [] } = useDepartments();
  const scope = useScope();

  const ownershipOptions = useMemo(() => {
    const sorted = OWNERSHIP_OPTIONS.filter(
      (o) => !["team", "overview"].includes(o.value) || scope !== "OWN",
    );
    const idx = sorted.findIndex((o) => o.value === defaultOwnership);
    if (idx > 0) {
      const [item] = sorted.splice(idx, 1);
      sorted.unshift(item);
    }
    return sorted;
  }, [defaultOwnership, scope]);

  const showDepartmentFilter = filters.ownership === "team";

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.status) count++;
    if (filters.priority) count++;
    if (filters.isCompleted) count++;
    if (filters.isCreated) count++;
    if (filters.isPrivate) count++;
    if (filters.isRecurring) count++;
    if (filters.isOneTime) count++;
    if (filters.recurrenceFrequency) count++;
    if (filters.isPaused) count++;
    if (filters.groupsOnly) count++;
    if (filters.createdAfter) count++;
    if (filters.createdBefore) count++;
    return count;
  }, [filters]);

  const handleClearFilters = () => {
    onFiltersChange({
      ownership: defaultOwnership,
      levelId: filters.levelId,
      groupsOnly: false,
      departmentIds: undefined,
    });
  };

  const handleOtherFilterToggle = (key: OtherFilterKey) => {
    if (key === "isOneTime") {
      const newValue = !filters.isOneTime;
      onFiltersChange({
        ...filters,
        isOneTime: newValue || undefined,
        ...(newValue
          ? { recurrenceFrequency: undefined, isRecurring: undefined }
          : {}),
      });
      return;
    }
    onFiltersChange({
      ...filters,
      [key]: !filters[key] || undefined,
    });
  };

  const handleRecurrenceFrequencyToggle = (value: RecurrenceFrequency) => {
    const isActive = filters.recurrenceFrequency === value;
    onFiltersChange({
      ...filters,
      recurrenceFrequency: isActive ? undefined : value,
      isRecurring: isActive ? undefined : true,
      isOneTime: undefined,
    });
  };

  const activeOwnership = filters.ownership || defaultOwnership;

  const activeOwnershipLabel =
    ownershipOptions.find((o) => o.value === activeOwnership)?.label ?? "Team";
  const getOwnershipCount = (ownership: PinOwnershipFilter) =>
    ownership === "overview" ? undefined : ownershipCounts?.[ownership];
  const activeOwnershipCount = getOwnershipCount(activeOwnership);

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="h-9 gap-1.5">
            {activeOwnershipLabel}
            {isLoadingCounts ? (
              <Spinner className="h-3 w-3" />
            ) : activeOwnershipCount != null ? (
              <span className="tabular-nums text-xs text-muted-foreground">
                {activeOwnershipCount}
              </span>
            ) : null}
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-44 p-1" align="start">
          {ownershipOptions.map((option) => {
            const isActive = activeOwnership === option.value;
            const count = getOwnershipCount(option.value);
            return (
              <button
                key={option.value}
                type="button"
                onClick={() =>
                  onFiltersChange({ ...filters, ownership: option.value })
                }
                className={cn(
                  "flex w-full items-center justify-between rounded-md px-3 py-2 text-sm transition-colors",
                  isActive
                    ? "bg-muted font-medium text-foreground"
                    : "text-muted-foreground hover:bg-muted/50",
                )}
              >
                {option.label}
                {isLoadingCounts ? (
                  <Spinner className="h-3 w-3" />
                ) : count != null ? (
                  <span className="tabular-nums text-xs text-muted-foreground/70">
                    {count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </PopoverContent>
      </Popover>

      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="h-9">
            <SlidersHorizontal className="h-4 w-4 mr-2" />
            Filters
            {activeFilterCount > 0 && (
              <span className="ml-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-foreground text-xs text-background">
                {activeFilterCount}
              </span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80 p-4" align="start">
          <div className="space-y-4">
            {showDepartmentFilter && (
              <DepartmentFilterSection
                departments={departments}
                selectedIds={filters.departmentIds}
                onChange={(departmentIds) =>
                  onFiltersChange({ ...filters, departmentIds })
                }
                accessibleDepartmentIds={accessibleDepartmentIds}
              />
            )}

            <FilterSection title="Status">
              {STATUS_OPTIONS.map((option) => {
                const isComplete = option.value === "COMPLETE";
                const isActive = isComplete
                  ? !!filters.isCompleted
                  : filters.status === option.value;

                return (
                  <FilterChip
                    key={option.value}
                    label={option.label}
                    icon={option.icon}
                    iconColor={option.iconColor}
                    active={isActive}
                    onClick={() => {
                      if (isComplete) {
                        onFiltersChange({
                          ...filters,
                          isCompleted: !filters.isCompleted,
                          status: !filters.isCompleted
                            ? undefined
                            : filters.status,
                        });
                      } else {
                        onFiltersChange({
                          ...filters,
                          status:
                            filters.status === option.value
                              ? undefined
                              : (option.value as ActivePinStatusFilter),
                          isCompleted: false,
                        });
                      }
                    }}
                  />
                );
              })}
            </FilterSection>

            <FilterSection title="Priority">
              {PRIORITY_OPTIONS.map((option) => (
                <FilterChip
                  key={option.value}
                  label={option.label}
                  active={filters.priority === option.value}
                  onClick={() =>
                    onFiltersChange({
                      ...filters,
                      priority:
                        filters.priority === option.value
                          ? undefined
                          : option.value,
                    })
                  }
                />
              ))}
            </FilterSection>

            <FrequencyFilterSection
              selected={filters.recurrenceFrequency ?? null}
              onChange={(value) => {
                if (value) {
                  handleRecurrenceFrequencyToggle(value);
                } else {
                  onFiltersChange({
                    ...filters,
                    recurrenceFrequency: undefined,
                    isRecurring: undefined,
                  });
                }
              }}
            />

            <FilterSection title="Other">
              {OTHER_OPTIONS.filter(
                (opt) => showGroupsFilter || opt.value !== "groupsOnly",
              ).map((option) => (
                <FilterChip
                  key={option.value}
                  label={option.label}
                  icon={option.icon}
                  iconColor={option.iconColor}
                  active={!!filters[option.value]}
                  onClick={() => handleOtherFilterToggle(option.value)}
                />
              ))}
            </FilterSection>

            <FilterSection title="Date Range">
              <DateRangeFilter
                from={filters.createdAfter}
                to={filters.createdBefore}
                onChange={(from, to) =>
                  onFiltersChange({
                    ...filters,
                    createdAfter: from,
                    createdBefore: to,
                  })
                }
              />
            </FilterSection>

            {activeFilterCount > 0 && (
              <ClearFiltersButton onClick={handleClearFilters} />
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
