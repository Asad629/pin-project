import { Feather, Ionicons } from "@expo/vector-icons";
import type { RecurringSeries } from "@pin/contracts/entities";
import type { RecurrenceFrequency } from "@pin/contracts/pins";
import dayjs from "dayjs";
import { memo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { DepartmentIcon, UserAvatar } from "shared/components";
import { useThemeColors } from "src/hooks/useThemeColors";
import {
  formatFrequencyLabel,
  getSeriesStatus,
} from "src/shared/recurringPins";

interface SeriesCardProps {
  series: RecurringSeries;
  onPress: () => void;
}

const SeriesCard = memo(({ series, onPress }: SeriesCardProps) => {
  const Colors = useThemeColors();
  const { isEnded, isPaused } = getSeriesStatus(series);
  const frequencyLabel =
    formatFrequencyLabel(series.frequency as RecurrenceFrequency) ||
    series.frequency;

  let dateText: string;
  let dateIcon: "calendar" | "flag" | "pause-circle" = "calendar";
  if (isPaused) {
    dateText = "Paused";
    dateIcon = "pause-circle";
  } else if (isEnded) {
    dateText = series.endDateTime
      ? `Ended ${dayjs(series.endDateTime).format("MMM D")}`
      : "Ended";
    dateIcon = "flag";
  } else if (series.nextOccurrence) {
    const next = dayjs(series.nextOccurrence);
    const isThisWeek = next.isBefore(dayjs().add(7, "day"));
    dateText = isThisWeek ? next.format("ddd, h:mm A") : next.format("MMM D");
  } else {
    dateText = "";
  }

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: Colors.ui.card }]}
      onPress={onPress}
      activeOpacity={0.6}
    >
      <View style={styles.body}>
        <View style={styles.titleRow}>
          {series.assignee ? (
            <UserAvatar
              user={series.assignee}
              size={20}
              textStyle={{ fontSize: 8 }}
              borderRadius={6}
            />
          ) : series.department ? (
            <DepartmentIcon
              department={series.department}
              containerSize={20}
              size={10}
              containerStyle={{ borderRadius: 6 }}
            />
          ) : null}
          <Text
            style={[styles.title, { color: Colors.ui.text }]}
            numberOfLines={1}
          >
            {series.title}
          </Text>
        </View>
        <View style={styles.meta}>
          {dateText !== "" && (
            <>
              <View
                style={[
                  styles.metaIconContainer,
                  {
                    borderColor: Colors.ui.border,
                    backgroundColor: Colors.ui.separator,
                  },
                ]}
              >
                <Feather
                  name={dateIcon}
                  size={10}
                  color={
                    isPaused ? Colors.orange.medium : Colors.ui.textSecondary
                  }
                />
              </View>
              <Text
                style={[
                  styles.metaText,
                  { color: Colors.ui.textSecondary },
                  isPaused && { color: Colors.orange.medium },
                ]}
              >
                {dateText}
              </Text>
            </>
          )}
          <Feather name="repeat" size={12} color={Colors.purple.medium} />
          <Text style={[styles.frequencyText, { color: Colors.purple.medium }]}>
            {frequencyLabel}
          </Text>
          {isEnded && (
            <View
              style={[
                styles.endedBadge,
                { backgroundColor: Colors.ui.separator },
              ]}
            >
              <Text
                style={[styles.endedText, { color: Colors.ui.textSecondary }]}
              >
                Ended
              </Text>
            </View>
          )}
        </View>
      </View>
      <Ionicons
        name="chevron-forward"
        size={16}
        color={Colors.ui.textSecondary}
      />
    </TouchableOpacity>
  );
});

export default SeriesCard;

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 8,
    padding: 14,
    gap: 12,
  },
  body: {
    flex: 1,
    gap: 6,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 15,
    flex: 1,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaIconContainer: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  metaText: {
    fontSize: 12,
    fontWeight: "500",
  },
  frequencyText: {
    fontSize: 12,
    fontWeight: "500",
  },
  endedBadge: {
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  endedText: {
    fontSize: 10,
    fontWeight: "600",
  },
});
