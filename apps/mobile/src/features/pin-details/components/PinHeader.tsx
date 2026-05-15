import type { Pin } from "@pin/contracts/entities";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import StatusTag from "src/features/pin-details/components/StatusTag";
import { useThemeColors } from "src/hooks/useThemeColors";
import {
  formatRecurrenceSummary,
  getSeriesStatus,
} from "src/shared/recurringPins";
import { useTimezone } from "src/stores/tenantStore";

interface PinHeaderProps {
  pinDetails?: Pin | null;
  statusControl?: React.ReactNode;
  onRecurringBadgePress?: () => void;
  onGroupBadgePress?: () => void;
  aiAssisted?: boolean;
}

const PinHeader = ({
  pinDetails,
  statusControl,
  onRecurringBadgePress,
  onGroupBadgePress,
  aiAssisted,
}: PinHeaderProps) => {
  const Colors = useThemeColors();
  const timezone = useTimezone();
  const recurrenceData = pinDetails?.recurrence;
  const { isEnded: isSeriesEnded, isPaused: isSeriesPaused } =
    getSeriesStatus(recurrenceData);
  const recurrenceLabel = formatRecurrenceSummary(
    recurrenceData,
    false,
    false,
    timezone,
    pinDetails?.dueDateTime,
  );

  return (
    <>
      <View style={styles.topRow}>
        <View style={styles.statusTagContainer}>
          {aiAssisted && <StatusTag type="ai" size="medium" />}
          {recurrenceLabel &&
            (onRecurringBadgePress ? (
              <TouchableOpacity
                onPress={onRecurringBadgePress}
                activeOpacity={0.7}
              >
                <StatusTag
                  type={
                    isSeriesEnded
                      ? "ended"
                      : isSeriesPaused
                        ? "paused"
                        : "recurring"
                  }
                  text={
                    isSeriesEnded
                      ? `Ended • ${recurrenceLabel}`
                      : isSeriesPaused
                        ? `Paused • ${recurrenceLabel}`
                        : recurrenceLabel
                  }
                  size="medium"
                />
              </TouchableOpacity>
            ) : (
              <StatusTag
                type={
                  isSeriesEnded
                    ? "ended"
                    : isSeriesPaused
                      ? "paused"
                      : "recurring"
                }
                text={
                  isSeriesEnded
                    ? `Ended • ${recurrenceLabel}`
                    : isSeriesPaused
                      ? `Paused • ${recurrenceLabel}`
                      : recurrenceLabel
                }
                size="medium"
              />
            ))}
          {pinDetails?.pinGroup && (
            <TouchableOpacity onPress={onGroupBadgePress} activeOpacity={0.7}>
              <StatusTag
                type="group"
                text={pinDetails.pinGroup.title}
                size="medium"
              />
            </TouchableOpacity>
          )}
          {pinDetails?.urgent && <StatusTag type="urgent" size="medium" />}
          {pinDetails?.isPrivate && <StatusTag type="private" size="medium" />}
        </View>
        <View style={styles.rightBadgeContainer}>{statusControl}</View>
      </View>

      <View style={styles.pinTitleAndDescription}>
        <Text style={[styles.title, { color: Colors.ui.text }]}>
          {pinDetails?.title}
        </Text>
        {pinDetails?.description && (
          <Text
            style={[styles.descriptionText, { color: Colors.ui.textSecondary }]}
          >
            {pinDetails?.description}
          </Text>
        )}
      </View>
    </>
  );
};

export default PinHeader;

const styles = StyleSheet.create({
  topRow: {
    justifyContent: "space-between",
    gap: 16,
  },
  statusTagContainer: {
    flexWrap: "wrap",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  rightBadgeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  pinTitleAndDescription: {
    gap: 12,
    marginBottom: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: "600",
  },
  descriptionText: {
    fontSize: 14,
    fontWeight: "400",
  },
});
