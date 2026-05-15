import type { PinFilters } from "@pin/contracts/entities";
import type { PinOwnershipFilter } from "@pin/contracts/pins";
import { useMemo } from "react";
import { useSelectedDepartmentIds } from "src/stores/departmentStore";
import {
  useActiveFilters,
  useActiveOwnershipFilter,
  useDateRange,
} from "src/stores/filtersStore";
import { buildApiFilters } from "src/utils/pinFilterUtils";

interface UsePinFiltersOptions {
  levelId?: string;
  showGroups?: boolean;
  ownershipOverride?: PinOwnershipFilter;
}

export default function usePinFilters(
  options: UsePinFiltersOptions = {},
): PinFilters {
  const { levelId, showGroups, ownershipOverride } = options;
  const storeOwnershipFilter = useActiveOwnershipFilter();
  const activeOwnershipFilter = ownershipOverride ?? storeOwnershipFilter;
  const activeFilters = useActiveFilters();
  const selectedDepartmentIds = useSelectedDepartmentIds();
  const dateRange = useDateRange();

  return useMemo(
    () =>
      buildApiFilters({
        activeOwnershipFilter,
        activeFilters,
        selectedDepartmentIds,
        levelId,
        dateRange,
        showGroups,
      }),
    [
      activeOwnershipFilter,
      activeFilters,
      selectedDepartmentIds,
      levelId,
      dateRange,
      showGroups,
    ],
  );
}
