import type { DepartmentMetrics } from "@pin/contracts/analytics";
import React from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import DepartmentIcon from "shared/components/Departments/DepartmentIcon";
import CollapsibleSection from "shared/components/ui/CollapsibleSection";
import Divider from "shared/components/ui/Divider";
import { useThemeColors } from "src/hooks/useThemeColors";

interface AnalyticsDepartmentPerformanceProps {
  departments: DepartmentMetrics[];
}

interface PerformanceBarProps {
  department: DepartmentMetrics;
}

const PerformanceBar = ({ department }: PerformanceBarProps) => {
  const Colors = useThemeColors();

  const getPerformanceColors = (rate: number) => {
    if (rate >= 90)
      return { progress: Colors.green.medium, badge: Colors.green.light };
    if (rate >= 80)
      return { progress: Colors.blue.medium, badge: Colors.blue.light };
    if (rate >= 70)
      return { progress: Colors.yellow.medium, badge: Colors.yellow.light };
    if (rate >= 60)
      return { progress: Colors.orange.medium, badge: Colors.orange.light };
    return { progress: Colors.red.medium, badge: Colors.red.light };
  };

  const colors = getPerformanceColors(department.completionRate);

  return (
    <View style={styles.performanceRow}>
      <View style={styles.departmentInfo}>
        <DepartmentIcon department={department} />
        <Text style={[styles.departmentName, { color: Colors.ui.text }]}>
          {department.name}
        </Text>
      </View>
      <View style={styles.metricsContainer}>
        <View style={[styles.countBadge, { backgroundColor: colors.badge }]}>
          <Text style={[styles.countText, { color: Colors.ui.text }]}>
            {department.completedPins}/{department.totalPins}
          </Text>
        </View>
        <View style={styles.progressContainer}>
          <Text style={[styles.percentageText, { color: Colors.ui.text }]}>
            {department.completionRate}%
          </Text>
          <View
            style={[
              styles.progressBarBackground,
              { backgroundColor: Colors.ui.separator },
            ]}
          >
            <View
              style={[
                styles.progressBarFill,
                {
                  width: `${department.completionRate}%`,
                  backgroundColor: colors.progress,
                },
              ]}
            />
          </View>
        </View>
      </View>
    </View>
  );
};

const AnalyticsDepartmentPerformance = ({
  departments,
}: AnalyticsDepartmentPerformanceProps) => {
  if (departments.length <= 1) {
    return null;
  }

  const sortedDepartments = [...departments].sort(
    (a, b) => b.completionRate - a.completionRate,
  );

  return (
    <CollapsibleSection title="Performance by Team">
      <FlatList
        data={sortedDepartments}
        renderItem={({ item }) => <PerformanceBar department={item} />}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={Divider}
        scrollEnabled={false}
      />
    </CollapsibleSection>
  );
};

const styles = StyleSheet.create({
  performanceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    gap: 12,
  },
  departmentInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  departmentName: {
    flex: 1,
    fontSize: 13,
    fontWeight: "400",
  },
  metricsContainer: {
    flexDirection: "row",
    gap: 20,
  },
  progressContainer: {
    flexDirection: "column",
    alignItems: "flex-end",
    gap: 4,
  },
  progressBarBackground: {
    width: 80,
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 3,
  },
  percentageText: {
    fontSize: 12,
    fontWeight: "400",
  },
  countBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 10,
  },
  countText: {
    fontSize: 12,
    fontWeight: "400",
  },
});

export default AnalyticsDepartmentPerformance;
