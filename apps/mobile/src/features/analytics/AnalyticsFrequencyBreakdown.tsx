import type { FrequencyBreakdownItem } from "@pin/contracts/analytics";
import { StyleSheet, Text, View } from "react-native";
import { CollapsibleSection } from "shared/components/ui";
import { useThemeColors } from "src/hooks/useThemeColors";

interface AnalyticsFrequencyBreakdownProps {
  frequencyBreakdown: FrequencyBreakdownItem[];
}

const FREQUENCY_LABELS: Record<string, string> = {
  HOURLY: "Hourly",
  DAILY: "Daily",
  WEEKLY: "Weekly",
  BIWEEKLY: "Biweekly",
  MONTHLY: "Monthly",
  EVERY_3_MONTHS: "Every 3 Months",
  EVERY_6_MONTHS: "Every 6 Months",
  YEARLY: "Yearly",
  CUSTOM: "Custom",
};

const FREQUENCY_WINDOW_LABELS: Record<string, string> = {
  HOURLY: "60m",
  DAILY: "24h",
  WEEKLY: "7d",
  BIWEEKLY: "14d",
  MONTHLY: "30d",
  EVERY_3_MONTHS: "90d",
  EVERY_6_MONTHS: "180d",
  YEARLY: "365d",
  CUSTOM: "24h",
};

function formatAvgTime(hours: number, frequency: string): string {
  if (frequency === "HOURLY") {
    const mins = Math.round(hours * 60);
    return mins === 0 ? "<1m" : `${mins}m`;
  }
  if (frequency === "DAILY") {
    const h = Math.round(hours);
    return h === 0 ? "<1h" : `${h}h`;
  }
  const days = Math.round(hours / 24);
  return days === 0 ? "<1d" : `${days}d`;
}

const AnalyticsFrequencyBreakdown = ({
  frequencyBreakdown,
}: AnalyticsFrequencyBreakdownProps) => {
  const Colors = useThemeColors();

  if (!frequencyBreakdown.length) return null;

  const getProgressColor = (ratio: number): string => {
    if (ratio <= 0.75) return Colors.green.medium;
    if (ratio <= 1.0) return Colors.orange.medium;
    return Colors.red.medium;
  };

  return (
    <CollapsibleSection title="By Frequency" count={frequencyBreakdown.length}>
      <View style={styles.list}>
        {frequencyBreakdown.map((item, index) => {
          const ratio =
            item.expectedWindowHours > 0
              ? item.avgCompletionTimeHours / item.expectedWindowHours
              : 0;
          const progressWidth = Math.min(ratio * 100, 100);
          const progressColor = getProgressColor(ratio);
          const isLast = index === frequencyBreakdown.length - 1;

          return (
            <View key={item.frequency}>
              <View style={styles.row}>
                <View style={styles.leftSection}>
                  <Text
                    style={[styles.frequencyLabel, { color: Colors.ui.text }]}
                  >
                    {FREQUENCY_LABELS[item.frequency] || item.frequency}
                  </Text>
                  <Text
                    style={[
                      styles.pinCount,
                      { color: Colors.ui.textSecondary },
                    ]}
                  >
                    {item.pinCount} pins
                  </Text>
                </View>

                <View style={styles.rightSection}>
                  <View style={styles.metricItem}>
                    <Text
                      style={[styles.metricValue, { color: Colors.ui.text }]}
                    >
                      {item.onTimeRate}%
                    </Text>
                    <Text
                      style={[
                        styles.metricLabel,
                        { color: Colors.ui.textSecondary },
                      ]}
                    >
                      on-time
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.metricDivider,
                      { backgroundColor: Colors.ui.separator },
                    ]}
                  />
                  <View style={styles.metricItem}>
                    <Text
                      style={[styles.metricValue, { color: Colors.ui.text }]}
                    >
                      {formatAvgTime(
                        item.avgCompletionTimeHours,
                        item.frequency,
                      )}
                    </Text>
                    <Text
                      style={[
                        styles.metricLabel,
                        { color: Colors.ui.textSecondary },
                      ]}
                    >
                      avg
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.progressRow}>
                <View
                  style={[
                    styles.progressBackground,
                    { backgroundColor: Colors.ui.separator },
                  ]}
                >
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${progressWidth}%`,
                        backgroundColor: progressColor,
                      },
                    ]}
                  />
                </View>
                <Text
                  style={[
                    styles.progressLabel,
                    { color: Colors.ui.textSecondary },
                  ]}
                >
                  {formatAvgTime(item.avgCompletionTimeHours, item.frequency)}{" "}
                  of{" "}
                  {FREQUENCY_WINDOW_LABELS[item.frequency] ||
                    `${item.expectedWindowHours}h`}
                </Text>
              </View>

              {!isLast && (
                <View
                  style={[
                    styles.separator,
                    { backgroundColor: Colors.ui.separator },
                  ]}
                />
              )}
            </View>
          );
        })}
      </View>
    </CollapsibleSection>
  );
};

const styles = StyleSheet.create({
  list: {
    gap: 0,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  leftSection: {
    gap: 2,
  },
  frequencyLabel: {
    fontSize: 15,
    fontWeight: "600",
  },
  pinCount: {
    fontSize: 12,
  },
  rightSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  metricItem: {
    alignItems: "center",
  },
  metricValue: {
    fontSize: 14,
    fontWeight: "700",
  },
  metricLabel: {
    fontSize: 10,
    marginTop: 1,
  },
  metricDivider: {
    width: 1,
    height: 24,
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  progressBackground: {
    flex: 1,
    height: 3,
    borderRadius: 1.5,
    overflow: "hidden",
  },
  progressLabel: {
    fontSize: 10,
  },
  progressFill: {
    height: "100%",
    borderRadius: 1.5,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginTop: 8,
  },
});

export default AnalyticsFrequencyBreakdown;
