import type { RecurrenceFrequency } from "@pin/contracts/pins";
import { useCallback } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  FadeInDown,
  FadeOutUp,
  LinearTransition,
} from "react-native-reanimated";
import { FilterSection } from "shared/components/Filters";
import DepartmentFilterRow from "shared/components/Filters/DepartmentFilterRow";
import FiltersBottomSheetLayout from "shared/components/Filters/FiltersBottomSheetLayout";
import Divider from "shared/components/ui/Divider";
import { useThemeColors } from "src/hooks/useThemeColors";

export type SeriesStatusFilter = "active" | "paused" | "ended";

const STATUS_OPTIONS = [
  {
    value: "paused",
    label: "Paused",
    icon: "pause-circle",
    iconColor: "#FB923C",
  },
  { value: "ended", label: "Ended", icon: "flag", iconColor: "#8E8E93" },
];

const FREQUENCY_OPTIONS = [
  { value: "HOURLY", label: "Hourly" },
  { value: "DAILY", label: "Daily" },
  { value: "WEEKLY", label: "Weekly" },
  { value: "BIWEEKLY", label: "Biweekly" },
  { value: "MONTHLY", label: "Monthly" },
  { value: "EVERY_3_MONTHS", label: "Every 3 Months" },
  { value: "EVERY_6_MONTHS", label: "Every 6 Months" },
  { value: "YEARLY", label: "Yearly" },
];

interface SeriesFiltersBottomSheetProps {
  isVisible: boolean;
  onDismiss: () => void;
  activeFilter: SeriesStatusFilter | null;
  onToggleFilter: (filter: SeriesStatusFilter) => void;
  activeFrequencyFilter: RecurrenceFrequency | null;
  onToggleFrequencyFilter: (frequency: RecurrenceFrequency) => void;
  showStatusFilter?: boolean;
  onClear: () => void;
  filteredCount: number;
  isLoadingCount?: boolean;
}

export default function SeriesFiltersBottomSheet({
  isVisible,
  onDismiss,
  activeFilter,
  onToggleFilter,
  activeFrequencyFilter,
  onToggleFrequencyFilter,
  showStatusFilter = true,
  onClear,
  filteredCount,
  isLoadingCount = false,
}: SeriesFiltersBottomSheetProps) {
  const Colors = useThemeColors();
  const activeFilters = activeFilter ? [activeFilter] : [];
  const activeFrequencyFilters = activeFrequencyFilter
    ? [activeFrequencyFilter]
    : [];

  const handleFilterChange = useCallback(
    (value: string) => {
      onToggleFilter(value as SeriesStatusFilter);
    },
    [onToggleFilter],
  );

  const handleFrequencyChange = useCallback(
    (value: string) => {
      onToggleFrequencyFilter(value as RecurrenceFrequency);
    },
    [onToggleFrequencyFilter],
  );

  return (
    <FiltersBottomSheetLayout
      isVisible={isVisible}
      onDismiss={onDismiss}
      count={filteredCount}
      label="series"
      hasActiveFilters={activeFilter !== null || activeFrequencyFilter !== null}
      onClearAll={onClear}
      isLoadingCount={isLoadingCount}
    >
      <Animated.View style={styles.scrollContent} layout={LinearTransition}>
        <Divider />

        <Animated.View
          style={styles.sectionContainer}
          layout={LinearTransition}
          entering={FadeInDown.duration(300)}
          exiting={FadeOutUp.duration(200)}
        >
          <DepartmentFilterRow />
        </Animated.View>

        <Divider />

        {showStatusFilter && (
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
              onFilterChange={handleFilterChange}
            />
          </Animated.View>
        )}

        <Animated.View
          style={[styles.sectionContainer, { paddingBottom: 0 }]}
          layout={LinearTransition}
          entering={FadeInDown.duration(300)}
          exiting={FadeOutUp.duration(200)}
        >
          <FilterSection
            title="Frequency"
            options={FREQUENCY_OPTIONS}
            activeFilters={activeFrequencyFilters}
            onFilterChange={handleFrequencyChange}
            titleIcon="repeat"
            titleIconColor={Colors.purple.medium}
          />
        </Animated.View>
      </Animated.View>
    </FiltersBottomSheetLayout>
  );
}

const styles = StyleSheet.create({
  sectionContainer: {
    paddingVertical: 20,
  },
  scrollContent: {
    paddingBottom: 40,
  },
});
