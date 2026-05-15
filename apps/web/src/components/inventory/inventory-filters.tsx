"use client";

import { useInventoryCategories } from "@/components/inventory/hooks/use-inventory";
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
import type { InventoryFilters as InventoryFiltersType } from "@pin/contracts/entities";
import type { InventoryStockStatus } from "@pin/contracts/inventory";
import { inventoryStockStatusValues } from "@pin/contracts/inventory/values";
import { Check, ChevronsUpDown, SlidersHorizontal } from "lucide-react";
import { useMemo } from "react";

const STATUS_LABELS: Record<InventoryStockStatus, string> = {
  inStock: "In Stock",
  lowStock: "Low Stock",
  outOfStock: "Out of Stock",
  overstocked: "Overstocked",
};

const STATUS_OPTIONS = inventoryStockStatusValues.map((value) => ({
  value,
  label: STATUS_LABELS[value],
}));

interface InventoryFiltersProps {
  filters: Partial<InventoryFiltersType>;
  onFiltersChange: (filters: Partial<InventoryFiltersType>) => void;
  accessibleDepartmentIds?: string[];
}

export function InventoryFilters({
  filters,
  onFiltersChange,
  accessibleDepartmentIds,
}: InventoryFiltersProps) {
  const { data: categories = [] } = useInventoryCategories();
  const { data: departments = [] } = useDepartments();
  const levels = useLevels();

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.status) count++;
    if (filters.categoriesIds?.length) count++;
    if (filters.levelId) count++;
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
          {!filters.categoriesIds?.length && (
            <DepartmentFilterSection
              departments={departments}
              selectedIds={filters.departmentIds}
              onChange={(departmentIds) =>
                onFiltersChange({ ...filters, departmentIds })
              }
              accessibleDepartmentIds={accessibleDepartmentIds}
            />
          )}

          <FilterSection title="Stock Status">
            {STATUS_OPTIONS.map((option) => (
              <FilterChip
                key={option.value}
                label={option.label}
                active={filters.status === option.value}
                onClick={() =>
                  onFiltersChange({
                    ...filters,
                    status:
                      filters.status === option.value
                        ? undefined
                        : option.value,
                  })
                }
              />
            ))}
          </FilterSection>

          {categories.length > 0 && (
            <FilterSection title="Category">
              <Popover modal={false}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-muted transition-colors cursor-pointer"
                  >
                    {filters.categoriesIds?.length ? (
                      <span className="text-sm">
                        {(() => {
                          const selectedCat = categories.find(
                            (c) => c.id === filters.categoriesIds?.[0],
                          );
                          return selectedCat?.name || "Selected";
                        })()}
                      </span>
                    ) : (
                      <span className="text-sm text-muted-foreground">
                        All Categories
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
                  {filters.categoriesIds?.length ? (
                    <div className="p-2 border-b">
                      <button
                        type="button"
                        onClick={() =>
                          onFiltersChange({
                            ...filters,
                            categoriesIds: undefined,
                          })
                        }
                        className="w-full flex items-center justify-center gap-2 px-2 py-1.5 rounded hover:bg-muted transition-colors text-sm text-muted-foreground"
                      >
                        Clear selection
                      </button>
                    </div>
                  ) : null}
                  <div className="max-h-48 overflow-y-auto p-2">
                    {categories.map((cat) => {
                      const isSelected = filters.categoriesIds?.includes(
                        cat.id,
                      );
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() =>
                            onFiltersChange({
                              ...filters,
                              categoriesIds: isSelected ? undefined : [cat.id],
                            })
                          }
                          className="w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted transition-colors"
                        >
                          <span className="text-sm truncate flex-1 text-left">
                            {cat.name}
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

          {activeFilterCount > 0 && (
            <ClearFiltersButton onClick={handleClearFilters} />
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
