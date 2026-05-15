"use client";

import { useEquipmentTypes } from "@/components/equipment/hooks/use-equipment";
import { useLocationFilterOptions } from "@/components/locations/hooks/use-locations";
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
import { useLevels } from "@/lib/stores";
import type { EquipmentFilters as EquipmentFiltersType } from "@pin/contracts/entities";
import type { EquipmentCondition } from "@pin/contracts/equipment";
import { equipmentConditionValues } from "@pin/contracts/equipment/values";
import { Check, ChevronsUpDown, SlidersHorizontal } from "lucide-react";
import Image from "next/image";
import { useMemo } from "react";

const CONDITION_LABELS: Record<EquipmentCondition, string> = {
  EXCELLENT: "Excellent",
  GOOD: "Good",
  POOR: "Poor",
  OUT_OF_SERVICE: "Out of Service",
};

const CONDITION_OPTIONS = equipmentConditionValues.map((value) => ({
  value,
  label: CONDITION_LABELS[value],
}));

const CURRENT_YEAR = new Date().getFullYear();
const EOL_YEAR_OPTIONS = Array.from({ length: 61 }, (_, i) => ({
  value: CURRENT_YEAR - 10 + i,
  label: String(CURRENT_YEAR - 10 + i),
}));

interface EquipmentFiltersProps {
  filters: Partial<EquipmentFiltersType>;
  onFiltersChange: (filters: Partial<EquipmentFiltersType>) => void;
  accessibleDepartmentIds?: string[];
}

export function EquipmentFilters({
  filters,
  onFiltersChange,
  accessibleDepartmentIds,
}: EquipmentFiltersProps) {
  const { data: equipmentTypes = [] } = useEquipmentTypes();
  const { data: departments = [] } = useDepartments();
  const { data: locationFilters } = useLocationFilterOptions();
  const levels = useLevels();

  const buildingOptions = useMemo(() => {
    const knownBuildings = locationFilters?.buildings ?? [];
    if (filters.building && !knownBuildings.includes(filters.building)) {
      return [...knownBuildings, filters.building].sort();
    }
    return knownBuildings;
  }, [locationFilters?.buildings, filters.building]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.condition) count++;
    if (filters.equipmentTypeId) count++;
    if (filters.building) count++;
    if (filters.levelId) count++;
    if (filters.endOfLifeYear) count++;
    return count;
  }, [filters]);

  const handleClearFilters = () => {
    onFiltersChange({
      departmentIds: filters.departmentIds,
    });
  };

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
          {!filters.equipmentTypeId && (
            <DepartmentFilterSection
              departments={departments}
              selectedIds={filters.departmentIds}
              onChange={(departmentIds) =>
                onFiltersChange({ ...filters, departmentIds })
              }
              accessibleDepartmentIds={accessibleDepartmentIds}
            />
          )}

          <FilterSection title="Condition">
            {CONDITION_OPTIONS.map((option) => (
              <FilterChip
                key={option.value}
                label={option.label}
                active={filters.condition === option.value}
                onClick={() =>
                  onFiltersChange({
                    ...filters,
                    condition:
                      filters.condition === option.value
                        ? undefined
                        : option.value,
                  })
                }
              />
            ))}
          </FilterSection>

          {equipmentTypes.length > 0 && (
            <FilterSection title="Equipment Type">
              <Popover modal={false}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-muted transition-colors cursor-pointer"
                  >
                    {filters.equipmentTypeId ? (
                      <>
                        {(() => {
                          const selectedType = equipmentTypes.find(
                            (t) => t.id === filters.equipmentTypeId,
                          );
                          return selectedType ? (
                            <>
                              {selectedType.icon && (
                                <Image
                                  src={selectedType.icon}
                                  alt={selectedType.name}
                                  width={20}
                                  height={20}
                                  className="rounded"
                                />
                              )}
                              <span className="text-sm">
                                {selectedType.name}
                              </span>
                            </>
                          ) : (
                            <span className="text-sm text-muted-foreground">
                              Select type...
                            </span>
                          );
                        })()}
                      </>
                    ) : (
                      <span className="text-sm text-muted-foreground">
                        All Types
                      </span>
                    )}
                    <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
                  </button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-64 p-0"
                  align="start"
                  disablePortal
                >
                  {filters.equipmentTypeId && (
                    <div className="p-2 border-b">
                      <button
                        type="button"
                        onClick={() =>
                          onFiltersChange({
                            ...filters,
                            equipmentTypeId: undefined,
                          })
                        }
                        className="w-full flex items-center justify-center gap-2 px-2 py-1.5 rounded hover:bg-muted transition-colors text-sm text-muted-foreground"
                      >
                        Clear selection
                      </button>
                    </div>
                  )}
                  <div className="max-h-48 overflow-y-auto p-2">
                    {equipmentTypes.map((type) => {
                      const isSelected = filters.equipmentTypeId === type.id;
                      return (
                        <button
                          key={type.id}
                          type="button"
                          onClick={() =>
                            onFiltersChange({
                              ...filters,
                              equipmentTypeId: isSelected ? undefined : type.id,
                            })
                          }
                          className="w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted transition-colors"
                        >
                          {type.icon && (
                            <Image
                              src={type.icon}
                              alt={type.name}
                              width={20}
                              height={20}
                              className="rounded"
                            />
                          )}
                          <span className="text-sm truncate flex-1 text-left">
                            {type.name}
                          </span>
                          {isSelected && (
                            <Check className="h-4 w-4 text-foreground" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </PopoverContent>
              </Popover>
            </FilterSection>
          )}

          {buildingOptions.length > 0 && (
            <FilterSection title="Building">
              {buildingOptions.map((b) => (
                <FilterChip
                  key={b}
                  label={b}
                  active={filters.building === b}
                  onClick={() =>
                    onFiltersChange({
                      ...filters,
                      building: filters.building === b ? undefined : b,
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
                  key={level.mappedinId}
                  label={level.shortName || level.name}
                  active={filters.levelId === level.mappedinId}
                  onClick={() =>
                    onFiltersChange({
                      ...filters,
                      levelId:
                        filters.levelId === level.mappedinId
                          ? undefined
                          : level.mappedinId,
                    })
                  }
                />
              ))}
            </FilterSection>
          )}

          <FilterSection title="End of Life Year">
            <Popover modal={false}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-muted transition-colors cursor-pointer"
                >
                  {filters.endOfLifeYear ? (
                    <span className="text-sm">{filters.endOfLifeYear}</span>
                  ) : (
                    <span className="text-sm text-muted-foreground">
                      All Years
                    </span>
                  )}
                  <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-48 p-0" align="start" disablePortal>
                {filters.endOfLifeYear && (
                  <div className="p-2 border-b">
                    <button
                      type="button"
                      onClick={() =>
                        onFiltersChange({
                          ...filters,
                          endOfLifeYear: undefined,
                        })
                      }
                      className="w-full flex items-center justify-center gap-2 px-2 py-1.5 rounded hover:bg-muted transition-colors text-sm text-muted-foreground"
                    >
                      Clear selection
                    </button>
                  </div>
                )}
                <div className="max-h-48 overflow-y-auto p-2">
                  {EOL_YEAR_OPTIONS.map((option) => {
                    const isSelected = filters.endOfLifeYear === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() =>
                          onFiltersChange({
                            ...filters,
                            endOfLifeYear: isSelected
                              ? undefined
                              : option.value,
                          })
                        }
                        className="w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted transition-colors"
                      >
                        <span className="text-sm flex-1 text-left">
                          {option.label}
                        </span>
                        {isSelected && (
                          <Check className="h-4 w-4 text-foreground" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </PopoverContent>
            </Popover>
          </FilterSection>

          {activeFilterCount > 0 && (
            <ClearFiltersButton onClick={handleClearFilters} />
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
