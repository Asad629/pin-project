import type { TopPerformer } from "@pin/contracts/analytics";
import React from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import DepartmentIcon from "shared/components/Departments/DepartmentIcon";
import UserAvatar from "shared/components/people/UserAvatar";
import CollapsibleSection from "shared/components/ui/CollapsibleSection";
import Divider from "shared/components/ui/Divider";
import OverlappingAvatars from "shared/components/ui/OverlappingAvatars";
import { getFullName } from "shared/utils/name";
import { useThemeColors } from "src/hooks/useThemeColors";
import { formatDurationFromHours } from "./utils";

interface AnalyticsTopPerformersProps {
  topPerformers: TopPerformer[];
}

interface PerformerBarProps {
  performer: TopPerformer;
}

const PerformerBar = ({ performer }: PerformerBarProps) => {
  const Colors = useThemeColors();

  const isMultiDepartmentUser =
    performer.user.departments && performer.user.departments.length > 1;

  return (
    <View style={styles.performerRow}>
      <View style={styles.performerInfo}>
        <UserAvatar user={performer.user} />
        <View style={styles.performerDetails}>
          <Text style={[styles.performerName, { color: Colors.ui.text }]}>
            {getFullName(performer.user)}
          </Text>
          {isMultiDepartmentUser ? (
            <OverlappingAvatars
              size={16}
              maxVisible={3}
              overlap={-4}
              containerStyle={{ marginTop: 4 }}
            >
              {performer.user.departments.map((dept) => (
                <DepartmentIcon
                  key={dept.id}
                  department={dept}
                  size={8}
                  containerSize={16}
                  containerStyle={{
                    borderWidth: 1,
                    borderColor: Colors.ui.card,
                  }}
                />
              ))}
            </OverlappingAvatars>
          ) : (
            <Text
              style={[
                styles.departmentText,
                { color: Colors.ui.textSecondary },
              ]}
            >
              {performer.user.departments?.[0]?.name || "No Department"}
            </Text>
          )}
        </View>
      </View>

      <View style={styles.performanceMetrics}>
        <View style={styles.metricRow}>
          <Text style={[styles.pinsValue, { color: Colors.ui.textMuted }]}>
            {performer.completedPins}
          </Text>
          <Text style={[styles.pinsLabel, { color: Colors.ui.textSecondary }]}>
            resolved
          </Text>
        </View>
        <View
          style={[
            styles.horizontalDivider,
            { backgroundColor: Colors.ui.separator },
          ]}
        />
        <View style={styles.metricRow}>
          <Text style={[styles.metricValue, { color: Colors.ui.textMuted }]}>
            {formatDurationFromHours(performer.avgCompletionTimeHours)}
          </Text>
          <Text
            style={[styles.metricLabel, { color: Colors.ui.textSecondary }]}
          >
            avg resolution
          </Text>
        </View>
        {performer.avgWorkDurationHours > 0 && (
          <View style={styles.metricRow}>
            <Text style={[styles.metricValue, { color: Colors.ui.textMuted }]}>
              {formatDurationFromHours(performer.avgWorkDurationHours)}
            </Text>
            <Text
              style={[styles.metricLabel, { color: Colors.ui.textSecondary }]}
            >
              avg duration
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

const AnalyticsTopPerformers = ({
  topPerformers,
}: AnalyticsTopPerformersProps) => {
  const displayedPerformers = topPerformers.slice(0, 10);

  return (
    <CollapsibleSection title="Top Performers">
      <FlatList
        data={displayedPerformers}
        renderItem={({ item }) => <PerformerBar performer={item} />}
        keyExtractor={(item) => item.user.id}
        ItemSeparatorComponent={Divider}
        scrollEnabled={false}
      />
    </CollapsibleSection>
  );
};

const styles = StyleSheet.create({
  performerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    gap: 12,
  },
  performerInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  performerDetails: {
    flex: 1,
  },
  performanceMetrics: {
    flexDirection: "column",
    alignItems: "flex-end",
    gap: 4,
  },
  performerName: {
    fontSize: 13,
    fontWeight: "400",
  },
  overlappingDepartmentIcon: {
    borderWidth: 1,
  },
  departmentText: {
    fontSize: 12,
    fontWeight: "400",
    marginTop: 2,
  },
  metricRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
  },
  pinsValue: {
    fontSize: 15,
    fontWeight: "600",
  },
  pinsLabel: {
    fontSize: 11,
    fontWeight: "400",
  },
  horizontalDivider: {
    width: "100%",
    height: 1,
    marginVertical: 1,
  },
  metricValue: {
    fontSize: 11,
    fontWeight: "500",
  },
  metricLabel: {
    fontSize: 10,
    fontWeight: "400",
  },
});

export default AnalyticsTopPerformers;
