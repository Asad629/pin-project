import type { RecurringOverviewMetrics } from "@pin/contracts/analytics";
import { StyleSheet, Text, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import {
  formatDurationFromHours,
  formatTrendChange,
  getTrendArrow,
  getTrendColor,
} from "./utils";

interface AnalyticsRecurringOverviewProps {
  overview: RecurringOverviewMetrics;
}

interface MetricCardProps {
  title: string;
  value: string | number;
  valueColor?: string;
  trendChange?: number;
  trendPeriod?: string;
  absoluteChange?: number;
}

const MetricCard = ({
  title,
  value,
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
    </View>
  );
};

const AnalyticsRecurringOverview = ({
  overview,
}: AnalyticsRecurringOverviewProps) => {
  const Colors = useThemeColors();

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
          title="ON-TIME RATE"
          value={`${overview.onTimeRate}%`}
          valueColor={
            overview.onTimeRate >= 80
              ? Colors.green.medium
              : overview.onTimeRate >= 50
                ? Colors.orange.medium
                : Colors.red.medium
          }
          trendChange={overview.trends?.onTimeRate?.change}
          trendPeriod={overview.trends?.onTimeRate?.period}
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
          title="AVG WORK DURATION"
          value={formatDurationFromHours(overview.avgWorkDurationHours)}
          trendChange={overview.trends?.avgWorkDurationHours?.change}
          trendPeriod={overview.trends?.avgWorkDurationHours?.period}
          absoluteChange={overview.trends?.avgWorkDurationHours?.absoluteChange}
        />
        <MetricCard
          title="MISSED"
          value={overview.missedPins}
          valueColor={
            overview.missedPins > 0 ? Colors.red.medium : Colors.green.medium
          }
          trendChange={overview.trends?.missedPins?.change}
          trendPeriod={overview.trends?.missedPins?.period}
          absoluteChange={overview.trends?.missedPins?.absoluteChange}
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
  trend: {
    fontSize: 10,
    fontWeight: "600",
    marginTop: 3,
  },
});

export default AnalyticsRecurringOverview;
