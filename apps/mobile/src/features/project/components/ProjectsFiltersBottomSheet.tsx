import type { ProjectStatus } from "@pin/contracts/projects";
import React from "react";
import FilterSection from "shared/components/Filters/FilterSection";
import FiltersBottomSheetLayout from "shared/components/Filters/FiltersBottomSheetLayout";

interface ProjectsFiltersBottomSheetProps {
  isVisible: boolean;
  onDismiss: () => void;
  status: ProjectStatus;
  onStatusChange: (status: ProjectStatus) => void;
  totalCount: number;
}

const STATUS_OPTIONS: { value: ProjectStatus; label: string }[] = [
  { value: "ACTIVE", label: "Active" },
  { value: "COMPLETED", label: "Completed" },
];

const DEFAULT_STATUS: ProjectStatus = "ACTIVE";

export default function ProjectsFiltersBottomSheet({
  isVisible,
  onDismiss,
  status,
  onStatusChange,
  totalCount,
}: ProjectsFiltersBottomSheetProps) {
  const hasActiveFilters = status !== DEFAULT_STATUS;

  return (
    <FiltersBottomSheetLayout
      isVisible={isVisible}
      onDismiss={onDismiss}
      count={totalCount}
      label="projects"
      hasActiveFilters={hasActiveFilters}
      onClearAll={() => onStatusChange(DEFAULT_STATUS)}
    >
      <FilterSection
        title="Status"
        options={STATUS_OPTIONS}
        activeFilters={[status]}
        onFilterChange={(option: { value: ProjectStatus } | ProjectStatus) => {
          const value = typeof option === "string" ? option : option.value;
          onStatusChange(value);
        }}
      />
    </FiltersBottomSheetLayout>
  );
}
