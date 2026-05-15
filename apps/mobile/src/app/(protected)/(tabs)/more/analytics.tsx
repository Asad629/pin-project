import type {
  AnalyticsData,
  AnalyticsPinType,
  RecurringAnalyticsData,
} from "@pin/contracts/analytics";
import type { Department } from "@pin/contracts/entities";
import { DateRangeBadge } from "features/analytics";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { AccessibleDepartmentsSelector } from "shared/components/Departments";
import { SegmentedTabBar } from "shared/components/ui";
import type { DateRange } from "shared/types";
import AnalyticsDepartmentPerformance from "src/features/analytics/AnalyticsDepartmentPerformance";
import AnalyticsFrequencyBreakdown from "src/features/analytics/AnalyticsFrequencyBreakdown";
import AnalyticsLocationHotspots from "src/features/analytics/AnalyticsLocationHotspots";
import AnalyticsOverview from "src/features/analytics/AnalyticsOverview";
import AnalyticsRecurringOverview from "src/features/analytics/AnalyticsRecurringOverview";
import AnalyticsTopPerformers from "src/features/analytics/AnalyticsTopPerformers";
import useAnalytics from "src/hooks/analytics/useAnalytics";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import { useUserDepartments } from "src/stores";

const ANALYTICS_TABS = [
  { label: "Single-Instance", value: "single-instance" },
  { label: "Recurring", value: "recurring" },
];

export default function Analytics() {
  const Colors = useThemeColors();
  const userDepartments = useUserDepartments();
  const [selectedDepartments, setSelectedDepartments] =
    useState<Department[]>(userDepartments);
  const [selectedDateRange, setSelectedDateRange] = useState<DateRange>({
    option: "last7days",
  });
  const [activeTab, setActiveTab] =
    useState<AnalyticsPinType>("single-instance");

  const {
    data: analytics,
    isLoading,
    refetch,
  } = useAnalytics({
    dateRange: selectedDateRange,
    departments: selectedDepartments,
    type: activeTab,
  });

  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Analytics" });
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  };

  const isRecurring = activeTab === "recurring";

  return (
    <ScrollView
      style={[styles.scrollView, { backgroundColor: Colors.ui.background }]}
      contentContainerStyle={styles.container}
      contentInsetAdjustmentBehavior="automatic"
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.topSection}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <DateRangeBadge
              selectedRange={selectedDateRange}
              onRangeChange={setSelectedDateRange}
            />
          </View>
          <View style={styles.headerRight}>
            <AccessibleDepartmentsSelector
              selectedDepartments={selectedDepartments}
              onDepartmentsChange={setSelectedDepartments}
            />
          </View>
        </View>

        <SegmentedTabBar
          options={ANALYTICS_TABS}
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as AnalyticsPinType)}
          containerStyle={styles.tabBarContainer}
        />
      </View>

      <View style={styles.analyticsContent}>
        {isLoading || !analytics ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.blue.medium} />
          </View>
        ) : isRecurring && "frequencyBreakdown" in analytics ? (
          <>
            <AnalyticsRecurringOverview
              overview={(analytics as RecurringAnalyticsData).overview}
            />
            <AnalyticsFrequencyBreakdown
              frequencyBreakdown={
                (analytics as RecurringAnalyticsData).frequencyBreakdown
              }
            />
            <AnalyticsDepartmentPerformance
              departments={analytics.departments}
            />
            <AnalyticsTopPerformers topPerformers={analytics.topPerformers} />
          </>
        ) : (
          <>
            <AnalyticsOverview analytics={analytics as AnalyticsData} />
            <AnalyticsDepartmentPerformance
              departments={analytics.departments}
            />
            <AnalyticsTopPerformers topPerformers={analytics.topPerformers} />
            {"locationHotspots" in analytics && (
              <AnalyticsLocationHotspots
                locationHotspots={(analytics as AnalyticsData).locationHotspots}
              />
            )}
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  container: {
    paddingTop: 8,
    paddingBottom: 160,
  },
  topSection: {
    gap: 14,
    marginBottom: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingRight: 20,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexShrink: 1,
  },
  headerRight: {
    alignItems: "flex-end",
    marginLeft: 12,
  },
  tabBarContainer: {
    paddingTop: 0,
    paddingBottom: 0,
    marginTop: 2,
  },
  loadingContainer: {
    padding: 40,
    alignItems: "center",
    gap: 12,
  },
  analyticsContent: {
    paddingHorizontal: 16,
    gap: 16,
  },
});
