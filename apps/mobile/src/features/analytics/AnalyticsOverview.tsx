import type { AnalyticsData } from "@pin/contracts/analytics";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import {
  formatDurationFromHours,
  formatTrendChange,
  getTrendArrow,
  getTrendColor,
} from "./utils";

interface AnalyticsOverviewProps {
  analytics: AnalyticsData;
}

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  valueColor?: string;
  trendChange?: number;
  trendPeriod?: string;
  absoluteChange?: number;
}

const MetricCard = ({
  title,
  value,
  subtitle,
  valueColor,
  trendChange,
  trendPeriod,
  absoluteChange,
}: MetricCardProps) => {
  const Colors = useThemeColors();

  const resolvedValueColor = valueColor ?? Colors.ui.textMuted;

  const renderTrend = () => {
    if (trendChange === undefined || !trendPeriod) return null;

    const arrow = getTrendArrow(trendChange);
    const trendColor = getTrendColor(trendChange, title, Colors);
    const trendText = formatTrendChange(trendChange, absoluteChange, title);

    return (
      <Text style={[styles.trend, { color: trendColor }]}>
        {arrow} {trendText}
      </Text>
    );
  };

  return (
    <View style={[styles.card, { backgroundColor: Colors.ui.card }]}>
      <Text style={[styles.title, { color: Colors.ui.textSecondary }]}>
        {title}
      </Text>
      <Text
        style={[styles.value, { color: resolvedValueColor }]}
        adjustsFontSizeToFit
        numberOfLines={1}
        minimumFontScale={0.7}
      >
        {value}
      </Text>
      {renderTrend()}
      {subtitle && (
        <Text style={[styles.subtitle, { color: Colors.ui.textSecondary }]}>
          {subtitle}
        </Text>
      )}
    </View>
  );
};

const AnalyticsOverview = ({ analytics }: AnalyticsOverviewProps) => {
  const Colors = useThemeColors();
  const { overview } = analytics;

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <MetricCard
          title="COMPLETION"
          value={`${overview.completionRate}%`}
          valueColor={
            overview.completionRate < 50
              ? Colors.red.medium
              : overview.completionRate < 80
                ? Colors.orange.medium
                : Colors.green.medium
          }
          trendChange={overview.trends?.completionRate?.change}
          trendPeriod={overview.trends?.completionRate?.period}
        />
        <MetricCard
          title="PINS CREATED"
          value={overview.totalPins}
          trendChange={overview.trends?.totalPins?.change}
          trendPeriod={overview.trends?.totalPins?.period}
        />
      </View>

      <View style={styles.row}>
        <MetricCard
          title="URGENT"
          value={overview.urgentPins}
          valueColor={Colors.red.medium}
          trendChange={overview.trends?.urgentPins?.change}
          trendPeriod={overview.trends?.urgentPins?.period}
          absoluteChange={overview.trends?.urgentPins?.absoluteChange}
        />
        <MetricCard
          title="OVERDUE"
          value={overview.overduePins}
          valueColor={
            overview.overduePins > 0 ? Colors.red.medium : Colors.green.medium
          }
          trendChange={overview.trends?.overduePins?.change}
          trendPeriod={overview.trends?.overduePins?.period}
          absoluteChange={overview.trends?.overduePins?.absoluteChange}
        />
      </View>

      <View style={styles.row}>
        <MetricCard
          title="AVG RESOLUTION"
          value={formatDurationFromHours(overview.avgCompletionTimeHours)}
          trendChange={overview.trends?.avgCompletionTimeHours?.change}
          trendPeriod={overview.trends?.avgCompletionTimeHours?.period}
          absoluteChange={
            overview.trends?.avgCompletionTimeHours?.absoluteChange
          }
        />
        <MetricCard
          title="AVG WORK DURATION"
          value={formatDurationFromHours(overview.avgWorkDurationHours)}
          trendChange={overview.trends?.avgWorkDurationHours?.change}
          trendPeriod={overview.trends?.avgWorkDurationHours?.period}
          absoluteChange={overview.trends?.avgWorkDurationHours?.absoluteChange}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  row: {
    flexDirection: "row",
    gap: 8,
  },
  card: {
    flex: 1,
    borderRadius: 8,
    padding: 16,
    alignItems: "flex-start",
  },
  value: {
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 4,
  },
  title: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: 10,
    marginTop: 1,
  },
  trend: {
    fontSize: 10,
    fontWeight: "600",
    marginTop: 3,
  },
});

export default AnalyticsOverview;
