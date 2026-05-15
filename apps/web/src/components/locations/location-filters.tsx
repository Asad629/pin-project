"use client";

import type { LocationFilters as LocationFiltersType } from "@/components/locations/hooks/use-locations";
import { ClearFiltersButton } from "@/components/shared/clear-filters-button";
import { FilterChip, FilterSection } from "@/components/shared/filters";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { getLevelName } from "@/lib/levels";
import { SlidersHorizontal } from "lucide-react";
import { useMemo } from "react";

interface LocationFiltersProps {
  filters: LocationFiltersType;
  onFiltersChange: (filters: LocationFiltersType) => void;
  buildings: string[];
  levels: string[];
}

export function LocationFilters({
  filters,
  onFiltersChange,
  buildings,
  levels,
}: LocationFiltersProps) {
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.building) count++;
    if (filters.levelId) count++;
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
          {buildings.length > 0 && (
            <FilterSection title="Building">
              {buildings.map((building) => (
                <FilterChip
                  key={building}
                  label={building}
                  active={filters.building === building}
                  onClick={() =>
                    onFiltersChange({
                      ...filters,
                      building:
                        filters.building === building ? undefined : building,
                    })
                  }
                />
              ))}
            </FilterSection>
          )}

          {levels.length > 0 && (
            <FilterSection title="Level">
              {levels.map((level) => (
                <FilterChip
                  key={level}
                  label={getLevelName(level)}
                  active={filters.levelId === level}
                  onClick={() =>
                    onFiltersChange({
                      ...filters,
                      levelId: filters.levelId === level ? undefined : level,
                    })
                  }
                />
              ))}
            </FilterSection>
          )}

          {activeFilterCount > 0 && (
            <ClearFiltersButton onClick={() => onFiltersChange({})} />
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
