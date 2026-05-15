import React, { useCallback } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  FadeInDown,
  FadeOutUp,
  LinearTransition,
} from "react-native-reanimated";
import DateRangeFilterSection from "shared/components/Filters/DateRangeFilterSection";
import DepartmentFilterRow from "shared/components/Filters/DepartmentFilterRow";
import FiltersBottomSheetLayout from "shared/components/Filters/FiltersBottomSheetLayout";
import FilterSection from "shared/components/Filters/FilterSection";
import Divider from "shared/components/ui/Divider";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import {
  OTHER_OPTIONS,
  PRIORITY_OPTIONS,
  RECURRING_FREQUENCY_OPTIONS,
  STATUS_OPTIONS,
  useActiveFilters,
  useActiveOwnershipFilter,
  useDateRange,
  useFiltersActions,
  useHasActiveFilters,
  type ActiveFilter,
  type DateRangeFilter,
} from "src/stores/filtersStore";

interface FiltersBottomSheetProps {
  isVisible: boolean;
  onDismiss: () => void;
  pinCount: number;
  isLoading: boolean;
  viewMode?: "map" | "list" | "search";
}

const FiltersBottomSheet = ({
  isVisible,
  onDismiss,
  pinCount,
  isLoading,
  viewMode = "map",
}: FiltersBottomSheetProps) => {
  const Colors = useThemeColors();
  const activeFilters = useActiveFilters();
  const activeOwnershipFilter = useActiveOwnershipFilter();
  const dateRange = useDateRange();
  const hasActiveFilters = useHasActiveFilters();
  const { toggleFilter, clearAllFilters, setDateRange, clearDateRange } =
    useFiltersActions();

  const handleDateRangeChange = useCallback(
    (newDateRange: DateRangeFilter) => {
      setDateRange(newDateRange);
      if (newDateRange.from && newDateRange.to) {
        mixpanel.track("Filter Applied", {
          filter: "date_range",
          view: viewMode,
        });
      }
    },
    [setDateRange, viewMode],
  );

  const handleClearDateRange = useCallback(() => {
    clearDateRange();
    mixpanel.track("Filter Cleared", {
      filter: "date_range",
      view: viewMode,
    });
  }, [clearDateRange, viewMode]);

  const handleFilterToggle = useCallback(
    (filterName: ActiveFilter) => {
      if (filterName === "COMPLETE") {
        mixpanel.track("Completed Toggle", {
          completed: !activeFilters.includes("COMPLETE"),
          view: viewMode,
        });
      } else {
        mixpanel.track("Filter Applied", {
          filter: filterName,
          view: viewMode,
        });
      }
      toggleFilter(filterName);
    },
    [toggleFilter, viewMode, activeFilters],
  );

  const showingCompleted = activeFilters.includes("COMPLETE");
  const showingGroups = activeFilters.includes("group");
  const headerLabel = showingGroups
    ? "groups"
    : `${showingCompleted ? "completed" : "active"} pins`;

  const showDepartmentFilter = activeOwnershipFilter === "team";

  return (
    <FiltersBottomSheetLayout
      isVisible={isVisible}
      onDismiss={onDismiss}
      count={pinCount}
      label={headerLabel}
      hasActiveFilters={hasActiveFilters}
      onClearAll={clearAllFilters}
      isLoadingCount={isLoading}
    >
      <Animated.View style={styles.scrollContent} layout={LinearTransition}>
        <Divider />

        {showDepartmentFilter && (
          <Animated.View
            style={styles.sectionContainer}
            layout={LinearTransition}
            entering={FadeInDown.duration(300)}
            exiting={FadeOutUp.duration(200)}
          >
            <DepartmentFilterRow />
          </Animated.View>
        )}

        {showDepartmentFilter && <Divider />}

        <Animated.View
          style={[styles.sectionContainer, { paddingBottom: 0 }]}
          layout={LinearTransition}
          entering={FadeInDown.duration(300)}
          exiting={FadeOutUp.duration(200)}
        >
          <FilterSection
            title="Priority"
            options={PRIORITY_OPTIONS}
            activeFilters={activeFilters}
            onFilterChange={handleFilterToggle}
          />
        </Animated.View>

        <Animated.View
          style={[styles.sectionContainer, { paddingBottom: 0 }]}
          layout={LinearTransition}
          entering={FadeInDown.duration(300)}
          exiting={FadeOutUp.duration(200)}
        >
          <FilterSection
            title="Status"
            options={STATUS_OPTIONS}
            activeFilters={activeFilters}
            onFilterChange={handleFilterToggle}
          />
        </Animated.View>

        <Animated.View
          style={[styles.sectionContainer, { paddingBottom: 0 }]}
          layout={LinearTransition}
          entering={FadeInDown.duration(300)}
          exiting={FadeOutUp.duration(200)}
        >
          <FilterSection
            title="Recurring Pins"
            options={RECURRING_FREQUENCY_OPTIONS}
            activeFilters={activeFilters}
            onFilterChange={handleFilterToggle}
            titleIcon="repeat"
            titleIconColor={Colors.purple.medium}
          />
        </Animated.View>

        <Animated.View
          style={[styles.sectionContainer, { paddingBottom: 0 }]}
          layout={LinearTransition}
          entering={FadeInDown.duration(300)}
          exiting={FadeOutUp.duration(200)}
        >
          <FilterSection
            title="Other"
            options={OTHER_OPTIONS}
            activeFilters={activeFilters}
            onFilterChange={handleFilterToggle}
            style={{ marginBottom: 0 }}
          />
        </Animated.View>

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

export default FiltersBottomSheet;
