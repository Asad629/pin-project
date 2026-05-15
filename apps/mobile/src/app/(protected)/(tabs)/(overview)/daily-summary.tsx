import { Ionicons } from "@expo/vector-icons";
import type { Department } from "@pin/contracts/entities";
import {
  CompletedSection,
  CreatedSection,
  SummaryStats,
  TeamActivitySection,
} from "features/daily-summary";
import useDailySummary from "hooks/analytics/useDailySummary";
import { useCallback, useMemo, useState } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Spinner } from "shared/components";
import { AccessibleDepartmentsSelector } from "shared/components/Departments";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useUserDepartments } from "src/stores/userProfileStore";

export default function DailySummaryScreen() {
  const Colors = useThemeColors();
  const userDepartments = useUserDepartments();
  const [selectedDepartments, setSelectedDepartments] =
    useState<Department[]>(userDepartments);

  const departmentIds = useMemo(
    () => selectedDepartments.map((d) => d.id),
    [selectedDepartments],
  );

  const { data, isLoading, refetch } = useDailySummary(departmentIds);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  if (isLoading && !refreshing) {
    return (
      <View
        style={[styles.container, { backgroundColor: Colors.ui.background }]}
      >
        <Spinner size="small" />
      </View>
    );
  }

  if (!data) {
    return (
      <View
        style={[
          styles.emptyContainer,
          { backgroundColor: Colors.ui.background },
        ]}
      >
        <Ionicons
          name="calendar-outline"
          size={48}
          color={Colors.ui.textSecondary}
        />
        <Text style={[styles.emptyTitle, { color: Colors.ui.text }]}>
          No Summary Available
        </Text>
        <Text style={[styles.emptySubtitle, { color: Colors.ui.textMuted }]}>
          Yesterday's summary hasn't been generated yet. Check back later.
        </Text>
      </View>
    );
  }

  const formattedDate = new Date(data.date + "T00:00:00").toLocaleDateString(
    "en-US",
    {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    },
  );

  return (
    <View style={[styles.container, { backgroundColor: Colors.ui.background }]}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <AccessibleDepartmentsSelector
            selectedDepartments={selectedDepartments}
            onDepartmentsChange={setSelectedDepartments}
          />
        </View>
        <Text style={[styles.headerText, { color: Colors.ui.text }]}>
          {formattedDate}
        </Text>

        <SummaryStats
          pinsCompleted={data.summary.pinsCompleted}
          pinsCreated={data.summary.pinsCreated}
          activeTeamMembers={data.summary.activeTeamMembers}
          totalTimeLoggedMinutes={data.summary.totalTimeLoggedMinutes}
        />

        <CompletedSection pins={data.completedPins} />
        <TeamActivitySection members={data.teamActivity} />
        <CreatedSection pins={data.createdPins} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
    gap: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "flex-start",
    marginTop: 12,
    marginBottom: 12,
  },
  headerText: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "600",
    marginTop: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: "center",
  },
});
