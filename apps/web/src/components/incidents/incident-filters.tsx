"use client";

import { ClearFiltersButton } from "@/components/shared/clear-filters-button";
import {
  DateRangeFilter,
  FilterChip,
  FilterSection,
} from "@/components/shared/filters";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useHasPermission } from "@/hooks/use-auth-access";
import {
  INCIDENT_STATUS_CONFIG,
  INCIDENT_STATUS_ORDER,
} from "@/lib/constants/incident-status";
import { getSubcategoriesForType } from "@pin/contracts/entities";
import type { IncidentListQuery, IncidentType } from "@pin/contracts/incidents";
import {
  Activity,
  AlertTriangle,
  Shield,
  SlidersHorizontal,
} from "lucide-react";
import { useMemo } from "react";

interface IncidentFilterBarProps {
  filters: Partial<IncidentListQuery>;
  onFiltersChange: (filters: Partial<IncidentListQuery>) => void;
}

const INCIDENT_TYPE_OPTIONS: {
  value: IncidentType;
  label: string;
  icon: React.ReactNode;
  iconColor: string;
}[] = [
  {
    value: "SECURITY",
    label: "Security",
    icon: <Shield className="h-3.5 w-3.5" />,
    iconColor: "text-blue-600 dark:text-blue-400",
  },
  {
    value: "SAFETY",
    label: "Safety",
    icon: <AlertTriangle className="h-3.5 w-3.5" />,
    iconColor: "text-yellow-600 dark:text-yellow-400",
  },
  {
    value: "MEDICAL",
    label: "Medical",
    icon: <Activity className="h-3.5 w-3.5" />,
    iconColor: "text-red-600 dark:text-red-400",
  },
];

export function IncidentFilterBar({
  filters,
  onFiltersChange,
}: IncidentFilterBarProps) {
  const canClose = useHasPermission("incidents.close");
  const visibleStatuses = useMemo(
    () =>
      canClose
        ? INCIDENT_STATUS_ORDER
        : INCIDENT_STATUS_ORDER.filter((s) => s !== "CLOSED"),
    [canClose],
  );

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.status) count++;
    if (filters.incidentType) count++;
    if (filters.incidentSubcategory) count++;
    if (filters.createdAfter) count++;
    if (filters.createdBefore) count++;
    return count;
  }, [filters]);

  const handleClearFilters = () => {
    onFiltersChange({});
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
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
              {visibleStatuses.map((status) => {
                const config = INCIDENT_STATUS_CONFIG[status];
                return (
                  <FilterChip
                    key={status}
                    label={config.label}
                    icon={config.icon}
                    iconColor={config.iconColor}
                    active={filters.status === status}
                    onClick={() =>
                      onFiltersChange({
                        ...filters,
                        status: filters.status === status ? undefined : status,
                      })
                    }
                  />
                );
              })}
            </FilterSection>

            <FilterSection title="Type">
              {INCIDENT_TYPE_OPTIONS.map((option) => (
                <FilterChip
                  key={option.value}
                  label={option.label}
                  icon={option.icon}
                  iconColor={option.iconColor}
                  active={filters.incidentType === option.value}
                  onClick={() =>
                    onFiltersChange({
                      ...filters,
                      incidentType:
                        filters.incidentType === option.value
                          ? undefined
                          : option.value,
                      incidentSubcategory: undefined,
                    })
                  }
                />
              ))}
            </FilterSection>

            {filters.incidentType && (
              <FilterSection title="Subcategory">
                {getSubcategoriesForType(filters.incidentType).map((sub) => (
                  <FilterChip
                    key={sub}
                    label={sub}
                    active={filters.incidentSubcategory === sub}
                    onClick={() =>
                      onFiltersChange({
                        ...filters,
                        incidentSubcategory:
                          filters.incidentSubcategory === sub ? undefined : sub,
                      })
                    }
                  />
                ))}
              </FilterSection>
            )}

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
