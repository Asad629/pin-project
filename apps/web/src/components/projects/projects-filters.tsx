"use client";

import { ClearFiltersButton } from "@/components/shared/clear-filters-button";
import { FilterChip, FilterSection } from "@/components/shared/filters";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { ProjectStatus } from "@pin/contracts/projects";
import { SlidersHorizontal } from "lucide-react";
import { useMemo } from "react";

interface ProjectsFiltersProps {
  status: ProjectStatus;
  onStatusChange: (status: ProjectStatus) => void;
}

export function ProjectsFilters({
  status,
  onStatusChange,
}: ProjectsFiltersProps) {
  const activeFilterCount = useMemo(
    () => (status === "COMPLETED" ? 1 : 0),
    [status],
  );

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
          <FilterSection title="Status">
            <FilterChip
              label="Active"
              active={status === "ACTIVE"}
              onClick={() => onStatusChange("ACTIVE")}
            />
            <FilterChip
              label="Completed"
              active={status === "COMPLETED"}
              onClick={() => onStatusChange("COMPLETED")}
            />
          </FilterSection>

          {activeFilterCount > 0 ? (
            <ClearFiltersButton onClick={() => onStatusChange("ACTIVE")} />
          ) : null}
        </div>
      </PopoverContent>
    </Popover>
  );
}
