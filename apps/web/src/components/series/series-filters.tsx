"use client";

import { ClearFiltersButton } from "@/components/shared/clear-filters-button";
import {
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
import Colors from "@/lib/colors";
import type { RecurrenceFrequency } from "@pin/contracts/pins";
import { CircleOff, Pause, SlidersHorizontal } from "lucide-react";
import { useMemo } from "react";

const STATUS_OPTIONS = [
  {
    value: "paused" as const,
    label: "Paused",
    icon: <Pause className="h-3.5 w-3.5" />,
    iconColor: Colors.yellow.medium,
  },
  {
    value: "ended" as const,
    label: "Ended",
    icon: <CircleOff className="h-3.5 w-3.5" />,
    iconColor: Colors.gray.medium,
  },
];

interface SeriesFilterBarProps {
  filters: {
    statusFilter: string | null;
    frequencyFilter: RecurrenceFrequency | null;
    departmentIds: string[];
  };
  onStatusChange: (status: string | null) => void;
  onFrequencyChange: (frequency: RecurrenceFrequency | null) => void;
  onDepartmentIdsChange: (ids: string[]) => void;
  onClearFilters: () => void;
}

export function SeriesFilterBar({
  filters,
  onStatusChange,
  onFrequencyChange,
  onDepartmentIdsChange,
  onClearFilters,
}: SeriesFilterBarProps) {
  const { data: departments = [] } = useDepartments();

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.statusFilter) count++;
    if (filters.frequencyFilter) count++;
    if (filters.departmentIds.length > 0) count++;
    return count;
  }, [filters]);

  return (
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
          <DepartmentFilterSection
            departments={departments}
            selectedIds={
              filters.departmentIds.length > 0
                ? filters.departmentIds
                : undefined
            }
            onChange={(ids) => onDepartmentIdsChange(ids ?? [])}
          />

          <FilterSection title="Status">
            {STATUS_OPTIONS.map((option) => (
              <FilterChip
                key={option.value}
                label={option.label}
                icon={option.icon}
                iconColor={option.iconColor}
                active={filters.statusFilter === option.value}
                onClick={() =>
                  onStatusChange(
                    filters.statusFilter === option.value ? null : option.value,
                  )
                }
              />
            ))}
          </FilterSection>

          <FrequencyFilterSection
            selected={filters.frequencyFilter}
            onChange={onFrequencyChange}
          />

          {activeFilterCount > 0 && (
            <ClearFiltersButton onClick={onClearFilters} />
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
