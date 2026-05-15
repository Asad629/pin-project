import { Feather } from "@expo/vector-icons";
import dayjs from "dayjs";
import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { ColorPalette } from "shared/colors";
import { useThemeColors } from "src/hooks/useThemeColors";

interface InstanceCounts {
  active: number;
  overdue: number;
  completed: number;
  cancelled: number;
}

interface SeriesScheduleCardProps {
  title: string;
  description?: string | null;
  scheduleSummary: string;
  nextOccurrence?: string | null;
  endDateTime?: string | null;
  isEnded: boolean;
  isPaused: boolean;
  occurrenceCount?: number;
  instanceCounts?: InstanceCounts;
  instanceDueDate?: string | null;
  isInstanceOverdue?: boolean;
}

const SeriesScheduleCard = ({
  title,
  description,
  scheduleSummary,
  nextOccurrence,
  endDateTime,
  isEnded,
  isPaused,
  occurrenceCount,
  instanceCounts,
  instanceDueDate,
  isInstanceOverdue,
}: SeriesScheduleCardProps) => {
  const ThemeColors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(ThemeColors), [ThemeColors]);
  const nextDate =
    nextOccurrence && !isEnded
      ? dayjs(nextOccurrence).format("MMM D, YYYY [at] h:mm A")
      : null;

  const showInstanceCounts =
    instanceCounts !== undefined &&
    occurrenceCount !== undefined &&
    occurrenceCount > 0;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: ThemeColors.ui.card,
          borderColor: ThemeColors.ui.border,
        },
      ]}
    >
      <Text
        style={[styles.title, { color: ThemeColors.ui.text }]}
        numberOfLines={2}
      >
        {title}
      </Text>
      {description ? (
        <Text
          style={[styles.description, { color: ThemeColors.ui.textSecondary }]}
        >
          {description}
        </Text>
      ) : null}

      <View
        style={[styles.divider, { backgroundColor: ThemeColors.ui.separator }]}
      />

      <View style={styles.meta}>
        <View style={styles.metaRow}>
          <Feather name="repeat" size={14} color={ThemeColors.blue.medium} />
          <Text
            style={[styles.metaText, { color: ThemeColors.ui.textSecondary }]}
          >
            {scheduleSummary}
          </Text>
        </View>

        {isPaused ? (
          <View style={styles.metaRow}>
            <Feather
              name="pause-circle"
              size={14}
              color={ThemeColors.orange.medium}
            />
            <Text style={dynamicStyles.pausedText}>Series is paused</Text>
          </View>
        ) : nextDate ? (
          <View style={styles.metaRow}>
            <Feather
              name="calendar"
              size={14}
              color={ThemeColors.ui.textSecondary}
            />
            <Text
              style={[styles.metaText, { color: ThemeColors.ui.textSecondary }]}
            >
              Next: {nextDate}
            </Text>
          </View>
        ) : null}

        <View style={styles.metaRow}>
          <Feather
            name={endDateTime ? "flag" : "minus-circle"}
            size={14}
            color={
              isEnded ? ThemeColors.red.medium : ThemeColors.ui.textSecondary
            }
          />
          <Text
            style={[
              styles.metaText,
              { color: ThemeColors.ui.textSecondary },
              isEnded && dynamicStyles.endedText,
            ]}
          >
            {isEnded && endDateTime
              ? `Ended ${dayjs(endDateTime).format("MMM D, YYYY")}`
              : endDateTime
                ? `Ends ${dayjs(endDateTime).format("MMM D, YYYY")}`
                : "Never ends"}
          </Text>
        </View>

        {occurrenceCount !== undefined && (
          <View style={styles.metaRow}>
            <Feather
              name="layers"
              size={14}
              color={ThemeColors.ui.textSecondary}
            />
            <Text
              style={[styles.metaText, { color: ThemeColors.ui.textSecondary }]}
            >
              {occurrenceCount} instance{occurrenceCount !== 1 ? "s" : ""}
            </Text>
          </View>
        )}

        {showInstanceCounts && (
          <View style={styles.instanceBreakdown}>
            {instanceCounts.active > 0 && (
              <View style={styles.metaRow}>
                <Feather
                  name="circle"
                  size={12}
                  color={ThemeColors.blue.medium}
                />
                <Text
                  style={[
                    styles.breakdownText,
                    { color: ThemeColors.ui.textSecondary },
                  ]}
                >
                  {instanceCounts.active} active
                </Text>
              </View>
            )}
            {instanceCounts.overdue > 0 && (
              <View style={styles.metaRow}>
                <Feather
                  name="alert-circle"
                  size={12}
                  color={ThemeColors.red.medium}
                />
                <Text
                  style={[
                    styles.breakdownText,
                    { color: ThemeColors.ui.textSecondary },
                  ]}
                >
                  {instanceCounts.overdue} overdue
                </Text>
              </View>
            )}
            {instanceCounts.completed > 0 && (
              <View style={styles.metaRow}>
                <Feather
                  name="check-circle"
                  size={12}
                  color={ThemeColors.green.medium}
                />
                <Text
                  style={[
                    styles.breakdownText,
                    { color: ThemeColors.ui.textSecondary },
                  ]}
                >
                  {instanceCounts.completed} completed
                </Text>
              </View>
            )}
            {instanceCounts.cancelled > 0 && (
              <View style={styles.metaRow}>
                <Feather
                  name="x-circle"
                  size={12}
                  color={ThemeColors.orange.medium}
                />
                <Text
                  style={[
                    styles.breakdownText,
                    { color: ThemeColors.ui.textSecondary },
                  ]}
                >
                  {instanceCounts.cancelled} cancelled
                </Text>
              </View>
            )}
          </View>
        )}

        {instanceDueDate && (
          <View style={styles.metaRow}>
            <Feather
              name="clock"
              size={14}
              color={
                isInstanceOverdue
                  ? ThemeColors.red.medium
                  : ThemeColors.ui.textSecondary
              }
            />
            <Text
              style={[
                styles.metaText,
                { color: ThemeColors.ui.textSecondary },
                isInstanceOverdue && dynamicStyles.overdueText,
              ]}
            >
              Due: {instanceDueDate}
              {isInstanceOverdue ? " (Overdue)" : ""}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 16,
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 4,
  },
  meta: {
    gap: 10,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  metaText: {
    fontSize: 13,
    fontWeight: "500",
    flex: 1,
  },
  instanceBreakdown: {
    marginLeft: 24,
    gap: 6,
  },
  breakdownText: {
    fontSize: 12,
    fontWeight: "500",
  },
});

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    endedText: {
      color: colors.red.medium,
      fontWeight: "600",
    },
    pausedText: {
      fontSize: 13,
      fontWeight: "500",
      color: colors.orange.medium,
    },
    overdueText: {
      color: colors.red.medium,
      fontWeight: "600",
    },
  });

export default SeriesScheduleCard;
