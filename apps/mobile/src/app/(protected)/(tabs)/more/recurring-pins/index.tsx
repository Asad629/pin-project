import type { RecurrenceFrequency } from "@pin/contracts/pins";
import { Stack, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AllSeriesTab from "src/features/series/AllSeriesTab";
import RecurringPinsHeader from "src/features/series/RecurringPinsHeader";
import type { SeriesStatusFilter } from "src/features/series/SeriesFiltersBottomSheet";
import SeriesFiltersBottomSheet from "src/features/series/SeriesFiltersBottomSheet";
import TimelineTab from "src/features/series/TimelineTab";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import SegmentedTabBar from "src/shared/components/ui/SegmentedTabBar";
import {
  useDepartmentsSelection,
  useScope,
  useUserDepartments,
} from "src/stores";

type TabKey = "timeline" | "series";

const TAB_OPTIONS = [
  { label: "Timeline", value: "timeline" },
  { label: "All Series", value: "series" },
];

export default function RecurringPinsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const Colors = useThemeColors();
  const scope = useScope();
  const selectedDepartments = useDepartmentsSelection();
  const userDepartments = useUserDepartments();
  const [activeTab, setActiveTab] = useState<TabKey>("timeline");
  const [filtersVisible, setFiltersVisible] = useState(false);
  const [statusFilter, setStatusFilter] = useState<SeriesStatusFilter | null>(
    null,
  );
  const [frequencyFilter, setFrequencyFilter] =
    useState<RecurrenceFrequency | null>(null);
  const [filteredCount, setFilteredCount] = useState(0);
  const [isFetchingCount, setIsFetchingCount] = useState(false);

  const departmentIds = useMemo(() => {
    if (scope !== "ALL") return undefined;
    const hasDeptFilter =
      selectedDepartments.length > 0 &&
      selectedDepartments.length !== userDepartments.length;
    return hasDeptFilter ? selectedDepartments.map((d) => d.id) : undefined;
  }, [scope, selectedDepartments, userDepartments.length]);

  const activeFilterCount =
    (statusFilter ? 1 : 0) +
    (frequencyFilter ? 1 : 0) +
    (departmentIds ? 1 : 0);

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Recurring Pins" });
  }, []);

  const navigateToSeries = useCallback(
    (recurrenceId: string) => {
      router.push(`/(protected)/series/${recurrenceId}`);
    },
    [router],
  );

  const handleTabChange = useCallback((value: string) => {
    const tab = value as TabKey;
    if (tab === "timeline") setStatusFilter(null);
    setActiveTab(tab);
  }, []);

  const handleFiltersPress = useCallback(() => {
    setFiltersVisible(true);
  }, []);

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          headerShadowVisible: false,
          header: () => (
            <View
              style={{
                backgroundColor: Colors.ui.background,
                paddingTop: insets.top,
              }}
            >
              <RecurringPinsHeader
                onFiltersPress={handleFiltersPress}
                activeFilterCount={activeFilterCount}
              />
            </View>
          ),
        }}
      />
      <View
        style={[styles.container, { backgroundColor: Colors.ui.background }]}
      >
        <SegmentedTabBar
          options={TAB_OPTIONS}
          value={activeTab}
          onValueChange={handleTabChange}
        />

        <View style={styles.content}>
          {activeTab === "timeline" ? (
            <TimelineTab
              onSeriesPress={navigateToSeries}
              frequencyFilter={frequencyFilter}
              departmentIds={departmentIds}
              onFilteredCountChange={setFilteredCount}
              onFetchingChange={setIsFetchingCount}
            />
          ) : (
            <AllSeriesTab
              onSeriesPress={navigateToSeries}
              statusFilter={statusFilter}
              frequencyFilter={frequencyFilter}
              departmentIds={departmentIds}
              onFilteredCountChange={setFilteredCount}
              onFetchingChange={setIsFetchingCount}
            />
          )}
        </View>
      </View>

      <SeriesFiltersBottomSheet
        isVisible={filtersVisible}
        onDismiss={() => setFiltersVisible(false)}
        activeFilter={statusFilter}
        onToggleFilter={(f) =>
          setStatusFilter((prev) => (prev === f ? null : f))
        }
        activeFrequencyFilter={frequencyFilter}
        onToggleFrequencyFilter={(f) =>
          setFrequencyFilter((prev) => (prev === f ? null : f))
        }
        showStatusFilter={activeTab === "series"}
        onClear={() => {
          setStatusFilter(null);
          setFrequencyFilter(null);
        }}
        filteredCount={filteredCount}
        isLoadingCount={isFetchingCount}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});
