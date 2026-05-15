import { Feather } from "@expo/vector-icons";
import type { Pin, PinRecurrenceData } from "@pin/contracts/entities";
import { StyleSheet, Text, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import { getFrequencyFlags, getSeriesStatus } from "src/shared/recurringPins";
import SeriesScheduleCard from "./SeriesScheduleCard";

interface ScheduleOverviewCardProps {
  basePin: Pin;
  recurrence: PinRecurrenceData;
  scheduleSummary: string;
}

const ScheduleOverviewCard = ({
  basePin,
  recurrence,
  scheduleSummary,
}: ScheduleOverviewCardProps) => {
  const ThemeColors = useThemeColors();
  const { isEnded, isPaused } = getSeriesStatus(recurrence);

  return (
    <>
      <View style={styles.cardWrapper}>
        <SeriesScheduleCard
          title={basePin.title}
          scheduleSummary={scheduleSummary}
          endDateTime={recurrence.endDateTime}
          isEnded={isEnded}
          isPaused={isPaused}
        />
      </View>

      {getFrequencyFlags(recurrence.frequency).usesDaysToComplete &&
        recurrence.daysToComplete !== undefined &&
        recurrence.daysToComplete > 0 && (
          <View style={styles.creationInfoBoxContainer}>
            <View
              style={[
                styles.creationInfoBox,
                { backgroundColor: ThemeColors.blue.lightest },
              ]}
            >
              <Feather name="info" size={16} color={ThemeColors.blue.medium} />
              <Text
                style={[
                  styles.creationInfoText,
                  { color: ThemeColors.blue.medium },
                ]}
              >
                {`Due ${recurrence.daysToComplete} day${
                  recurrence.daysToComplete === 1 ? "" : "s"
                } after creation`}
              </Text>
            </View>
          </View>
        )}
    </>
  );
};

const styles = StyleSheet.create({
  cardWrapper: {
    marginHorizontal: 12,
    marginTop: 4,
  },
  creationInfoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  creationInfoBoxContainer: {
    marginHorizontal: 16,
    marginBottom: 4,
  },
  creationInfoText: {
    flex: 1,
    fontSize: 12,
    fontWeight: "500",
    lineHeight: 16,
  },
});

export default ScheduleOverviewCard;
