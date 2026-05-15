"use client";

import { useRoles } from "@/components/roles/hooks/use-roles";
import { ClearFiltersButton } from "@/components/shared/clear-filters-button";
import {
  DepartmentFilterSection,
  FilterChip,
  FilterSection,
} from "@/components/shared/filters";
import { useDepartments } from "@/components/teams/hooks/use-departments";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { SlidersHorizontal } from "lucide-react";
import { useMemo } from "react";

export interface UserFilters {
  departmentIds?: string[];
  roleId?: string;
}

interface UserFiltersProps {
  filters: UserFilters;
  onFiltersChange: (filters: UserFilters) => void;
}

export function UserFilters({ filters, onFiltersChange }: UserFiltersProps) {
  const { data: departments = [] } = useDepartments();
  const { data: roles = [] } = useRoles();

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (
      filters.departmentIds &&
      filters.departmentIds.length > 0 &&
      filters.departmentIds.length < departments.length
    )
      count++;
    if (filters.roleId && filters.roleId !== "all") count++;
    return count;
  }, [filters, departments.length]);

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
            selectedIds={filters.departmentIds}
            onChange={(departmentIds) =>
              onFiltersChange({ ...filters, departmentIds })
            }
          />

          <FilterSection title="Role">
            <FilterChip
              label="All"
              active={!filters.roleId || filters.roleId === "all"}
              onClick={() => onFiltersChange({ ...filters, roleId: "all" })}
            />
            {roles.map((role) => (
              <FilterChip
                key={role.id}
                label={role.name}
                active={filters.roleId === role.id}
                onClick={() => onFiltersChange({ ...filters, roleId: role.id })}
              />
            ))}
          </FilterSection>

          {activeFilterCount > 0 && (
            <ClearFiltersButton
              onClick={() =>
                onFiltersChange({ departmentIds: undefined, roleId: "all" })
              }
            />
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
