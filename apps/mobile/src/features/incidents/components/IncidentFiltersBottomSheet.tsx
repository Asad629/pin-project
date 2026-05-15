import { getSubcategoriesForType } from "@pin/contracts/entities";
import type { IncidentStatus, IncidentType } from "@pin/contracts/incidents";
import { useCallback, useMemo } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  FadeInDown,
  FadeOutUp,
  LinearTransition,
} from "react-native-reanimated";
import DateRangeFilterSection from "shared/components/Filters/DateRangeFilterSection";
import FiltersBottomSheetLayout from "shared/components/Filters/FiltersBottomSheetLayout";
import FilterSection from "shared/components/Filters/FilterSection";
import Divider from "shared/components/ui/Divider";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import type { DateRangeFilter } from "src/stores/filtersStore";
import {
  useIncidentDateRange,
  useIncidentFiltersActions,
  useIncidentHasActiveFilters,
  useIncidentStatusFilter,
  useIncidentSubcategoryFilter,
  useIncidentTypeFilter,
  type IncidentDateRange,
} from "src/stores/incidentFiltersStore";
import { useHasPermission } from "src/stores/userProfileStore";

const TYPE_OPTIONS = [
  { label: "Security", value: "SECURITY" },
  { label: "Safety", value: "SAFETY" },
  { label: "Medical", value: "MEDICAL" },
];

interface IncidentFiltersBottomSheetProps {
  isVisible: boolean;
  onDismiss: () => void;
  incidentCount: number;
  isLoading: boolean;
  viewMode?: "map" | "list" | "search";
}

const IncidentFiltersBottomSheet = ({
  isVisible,
  onDismiss,
  incidentCount,
  isLoading,
  viewMode = "list",
}: IncidentFiltersBottomSheetProps) => {
  const colors = useThemeColors();
  const canClose = useHasPermission("incidents.close");

  const statusOptions = useMemo(() => {
    const options = [
      {
        label: "Open",
        value: "OPEN",
        icon: "alert-circle",
        iconColor: colors.red.medium,
      },
      {
        label: "Dispatched",
        value: "DISPATCHED",
        icon: "send",
        iconColor: colors.orange.medium,
      },
      {
        label: "On Scene",
        value: "ON_SCENE",
        icon: "map-pin",
        iconColor: colors.purple.medium,
      },
      {
        label: "Cleared",
        value: "CLEARED",
        icon: "check-circle",
        iconColor: colors.green.medium,
      },
    ];
    if (canClose) {
      options.push({
        label: "Closed",
        value: "CLOSED",
        icon: "lock",
        iconColor: colors.gray.dark,
      });
    }
    return options;
  }, [colors, canClose]);

  const statusFilter = useIncidentStatusFilter();
  const typeFilter = useIncidentTypeFilter();
  const subcategoryFilter = useIncidentSubcategoryFilter();
  const dateRange = useIncidentDateRange();
  const hasActiveFilters = useIncidentHasActiveFilters();
  const {
    setStatusFilter,
    setTypeFilter,
    setSubcategoryFilter,
    setDateRange,
    clearDateRange,
    clearAllFilters,
  } = useIncidentFiltersActions();

  const activeStatusFilters = statusFilter ? [statusFilter] : [];
  const activeTypeFilters = typeFilter ? [typeFilter] : [];
  const headerLabel = `${statusFilter === "CLEARED" ? "cleared" : statusFilter === "CLOSED" ? "closed" : "active"} incidents`;

  const handleStatusChange = useCallback(
    (value: string) => {
      const newStatus = value as IncidentStatus;
      setStatusFilter(statusFilter === newStatus ? null : newStatus);
      mixpanel.track("Incident Filter Applied", {
        filter: "status",
        value,
        view: viewMode,
      });
    },
    [statusFilter, setStatusFilter, viewMode],
  );

  const handleTypeChange = useCallback(
    (value: string) => {
      const newType = value as IncidentType;
      setTypeFilter(typeFilter === newType ? null : newType);
      mixpanel.track("Incident Filter Applied", {
        filter: "type",
        value,
        view: viewMode,
      });
    },
    [typeFilter, setTypeFilter, viewMode],
  );

  const subcategoryOptions = useMemo(() => {
    if (!typeFilter) return [];
    return getSubcategoriesForType(typeFilter).map((sub) => ({
      label: sub,
      value: sub,
    }));
  }, [typeFilter]);

  const activeSubcategoryFilters = subcategoryFilter ? [subcategoryFilter] : [];

  const handleSubcategoryChange = useCallback(
    (value: string) => {
      setSubcategoryFilter(subcategoryFilter === value ? null : value);
      mixpanel.track("Incident Filter Applied", {
        filter: "subcategory",
        value,
        view: viewMode,
      });
    },
    [subcategoryFilter, setSubcategoryFilter, viewMode],
  );

  const handleDateRangeChange = useCallback(
    (newDateRange: DateRangeFilter) => {
      setDateRange(newDateRange as IncidentDateRange);
      if (newDateRange.from && newDateRange.to) {
        mixpanel.track("Incident Filter Applied", {
          filter: "date_range",
          view: viewMode,
        });
      }
    },
    [setDateRange, viewMode],
  );

  const handleClearDateRange = useCallback(() => {
    clearDateRange();
    mixpanel.track("Incident Filter Cleared", {
      filter: "date_range",
      view: viewMode,
    });
  }, [clearDateRange, viewMode]);

  return (
    <FiltersBottomSheetLayout
      isVisible={isVisible}
      onDismiss={onDismiss}
      count={incidentCount}
      label={headerLabel}
      hasActiveFilters={hasActiveFilters}
      onClearAll={clearAllFilters}
      isLoadingCount={isLoading}
    >
      <Animated.View style={styles.scrollContent} layout={LinearTransition}>
        <Divider />

        <Animated.View
          style={[styles.sectionContainer, { paddingBottom: 0 }]}
          layout={LinearTransition}
          entering={FadeInDown.duration(300)}
          exiting={FadeOutUp.duration(200)}
        >
          <FilterSection
            title="Status"
            options={statusOptions}
            activeFilters={activeStatusFilters}
            onFilterChange={handleStatusChange}
          />
        </Animated.View>

        <Animated.View
          style={[styles.sectionContainer, { paddingBottom: 0 }]}
          layout={LinearTransition}
          entering={FadeInDown.duration(300)}
          exiting={FadeOutUp.duration(200)}
        >
          <FilterSection
            title="Type"
            options={TYPE_OPTIONS}
            activeFilters={activeTypeFilters}
            onFilterChange={handleTypeChange}
          />
        </Animated.View>

        {typeFilter && subcategoryOptions.length > 0 && (
          <Animated.View
            style={[styles.sectionContainer, { paddingBottom: 0 }]}
            layout={LinearTransition}
            entering={FadeInDown.duration(300)}
            exiting={FadeOutUp.duration(200)}
          >
            <FilterSection
              title="Subcategory"
              options={subcategoryOptions}
              activeFilters={activeSubcategoryFilters}
              onFilterChange={handleSubcategoryChange}
            />
          </Animated.View>
        )}

        <Animated.View
          style={styles.sectionContainer}
          layout={LinearTransition}
          entering={FadeInDown.duration(300)}
          exiting={FadeOutUp.duration(200)}
        >
          <DateRangeFilterSection
            dateRange={dateRange}
            onDateRangeChange={handleDateRangeChange}
            onClearDateRange={handleClearDateRange}
          />
        </Animated.View>
      </Animated.View>
    </FiltersBottomSheetLayout>
  );
};

const styles = StyleSheet.create({
  sectionContainer: {
    paddingVertical: 20,
  },
  scrollContent: {
    paddingBottom: 40,
  },
});

export default IncidentFiltersBottomSheet;
