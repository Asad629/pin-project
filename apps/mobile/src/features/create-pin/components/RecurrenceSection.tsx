import { Feather } from "@expo/vector-icons";
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import React, { useEffect, useState } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { TimeField } from "shared/components/schedule";
import { useThemeColors } from "src/hooks/useThemeColors";
import {
  FREQUENCY_OPTIONS,
  MAX_DAYS_TO_COMPLETE,
  formatHourlyTime,
  generateScheduleSummary,
  getFrequencyFlags,
  isValidFrequency,
} from "src/shared/recurringPins";
import type { RecurrenceSettings } from "src/stores/newPinStore";
import { useTimezone } from "src/stores/tenantStore";
import RecurrenceScheduleFields from "./RecurrenceScheduleFields";

dayjs.extend(utc);
dayjs.extend(timezone);

interface RecurrenceSectionProps {
  recurrence: RecurrenceSettings;
  setRecurrence: (updates: Partial<RecurrenceSettings>) => void;
  timePickerValue: Date;
  setTimePickerVisible: (visible: boolean) => void;
  setFrequencySheetVisible: (visible: boolean) => void;
  timeValidationError: string | null;
  isDaysToCompleteEditing: boolean;
  setIsDaysToCompleteEditing: (editing: boolean) => void;
  formattedFirstOccurrence: string;
  blurAllInputs: () => void;
  scrollToEnd: () => void;
  openDatePicker: (type: "firstOccurrence") => void;
  openHourlyTimePicker?: (type: "start" | "end") => void;
}

const RecurrenceSection = ({
  recurrence,
  setRecurrence,
  timePickerValue,
  setTimePickerVisible,
  setFrequencySheetVisible,
  timeValidationError,
  isDaysToCompleteEditing,
  setIsDaysToCompleteEditing,
  formattedFirstOccurrence,
  blurAllInputs,
  scrollToEnd,
  openDatePicker,
  openHourlyTimePicker,
}: RecurrenceSectionProps) => {
  const Colors = useThemeColors();
  const tz = useTimezone();
  const [hasConvertedInitialTime, setHasConvertedInitialTime] = useState(false);

  const { enabled, frequency } = recurrence;
  const flags = getFrequencyFlags(frequency);

  const isAnyStandardRecurrence = enabled && isValidFrequency(frequency);
  const isHourlyRecurrence = enabled && flags.isHourly;
  const isWeeklyRecurrence = enabled && flags.isWeekly;
  const isMonthlyRecurrence = enabled && flags.isMonthly;
  const isBiweeklyRecurrence = enabled && flags.isBiweekly;
  const isEvery3MonthsRecurrence = enabled && flags.isEvery3Months;
  const isEvery6MonthsRecurrence = enabled && flags.isEvery6Months;
  const isYearlyRecurrence = enabled && flags.isYearly;
  const showsDaysToCompleteFields = enabled && flags.usesDaysToComplete;

  useEffect(() => {
    if (isAnyStandardRecurrence && !hasConvertedInitialTime) {
      const timeString = timePickerValue.toLocaleString("en-US", {
        timeZone: tz,
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
      });

      if (recurrence.time !== timeString) {
        setRecurrence({ time: timeString });
      }
      setHasConvertedInitialTime(true);
    }

    if (!recurrence.enabled) {
      setHasConvertedInitialTime(false);
    }
  }, [
    recurrence.enabled,
    isAnyStandardRecurrence,
    hasConvertedInitialTime,
    timePickerValue,
    recurrence.time,
    setRecurrence,
    tz,
  ]);

  const renderScheduleSummary = () => {
    const formatTime = () => dayjs(timePickerValue).format("hh:mm A");

    const summary = generateScheduleSummary(
      {
        frequency,
        firstOccurrenceDate: recurrence.firstOccurrenceDate,
        daysToComplete: recurrence.daysToComplete,
        hourlyStartTime: recurrence.hourlyStartTime,
        hourlyEndTime: recurrence.hourlyEndTime,
      },
      { validate: true, useDetailedHourly: true, formatTime },
    );

    if (summary) {
      return summary;
    }

    return (
      <>
        Repeats{" "}
        {FREQUENCY_OPTIONS.find(
          (option) => option.value === recurrence.frequency,
        )?.label?.toLowerCase() ?? recurrence.frequency.toLowerCase()}{" "}
        at {dayjs(timePickerValue).format("hh:mm A")}
      </>
    );
  };

  const getMaxDaysToComplete = (): number => {
    if (isWeeklyRecurrence) return MAX_DAYS_TO_COMPLETE.WEEKLY;
    if (isMonthlyRecurrence) return MAX_DAYS_TO_COMPLETE.MONTHLY;
    if (isBiweeklyRecurrence) return MAX_DAYS_TO_COMPLETE.BIWEEKLY;
    if (isEvery3MonthsRecurrence) return MAX_DAYS_TO_COMPLETE.EVERY_3_MONTHS;
    if (isEvery6MonthsRecurrence) return MAX_DAYS_TO_COMPLETE.EVERY_6_MONTHS;
    if (isYearlyRecurrence) return MAX_DAYS_TO_COMPLETE.YEARLY;
    return 30;
  };

  return (
    <View style={[styles.scheduleGroup, { backgroundColor: Colors.ui.card }]}>
      <View style={styles.scheduleCard}>
        <View style={styles.scheduleHeader}>
          <Feather name="calendar" size={16} color={Colors.blue.medium} />
          <Text style={[styles.labelDark, { color: Colors.ui.text }]}>
            Schedule Settings
          </Text>
        </View>

        <View style={styles.scheduleField}>
          <Text
            style={[styles.scheduleLabel, { color: Colors.ui.textSecondary }]}
          >
            Frequency
          </Text>
          <TouchableOpacity
            style={[
              styles.selectBox,
              {
                borderColor: Colors.ui.border,
                backgroundColor: Colors.ui.card,
              },
            ]}
            onPress={() => setFrequencySheetVisible(true)}
          >
            <Text
              style={[styles.selectBoxText, { color: Colors.ui.textSecondary }]}
            >
              {
                FREQUENCY_OPTIONS.find(
                  (option) => option.value === recurrence.frequency,
                )?.label
              }
            </Text>
            <Feather
              name="chevron-down"
              size={16}
              color={Colors.ui.textSecondary}
            />
          </TouchableOpacity>
        </View>

        {isAnyStandardRecurrence && (
          <View style={styles.scheduleField}>
            <Text
              style={[styles.scheduleLabel, { color: Colors.ui.textSecondary }]}
            >
              When should the first pin be created?
            </Text>
            <TouchableOpacity
              style={[
                styles.selectBox,
                {
                  borderColor: Colors.ui.border,
                  backgroundColor: Colors.ui.card,
                },
              ]}
              onPress={() => {
                blurAllInputs();
                openDatePicker("firstOccurrence");
              }}
            >
              <Text
                style={[
                  styles.selectBoxText,
                  { color: Colors.ui.textSecondary },
                  !recurrence.firstOccurrenceDate && {
                    color: Colors.ui.textMuted,
                  },
                ]}
              >
                {formattedFirstOccurrence}
              </Text>
              <Feather
                name="calendar"
                size={16}
                color={Colors.ui.textSecondary}
              />
            </TouchableOpacity>
          </View>
        )}

        {isHourlyRecurrence && (
          <>
            <View style={styles.scheduleField}>
              <Text
                style={[
                  styles.scheduleLabel,
                  { color: Colors.ui.textSecondary },
                ]}
              >
                Start time (first pin of the day)
              </Text>
              <TouchableOpacity
                style={[
                  styles.selectBox,
                  {
                    borderColor: Colors.ui.border,
                    backgroundColor: Colors.ui.card,
                  },
                ]}
                onPress={() => {
                  blurAllInputs();
                  openHourlyTimePicker?.("start");
                  if (Platform.OS === "ios")
                    setTimeout(() => scrollToEnd(), 100);
                }}
              >
                <Text
                  style={[
                    styles.selectBoxText,
                    { color: Colors.ui.textSecondary },
                  ]}
                >
                  {formatHourlyTime(recurrence.hourlyStartTime, tz)}
                </Text>
                <Feather
                  name="clock"
                  size={16}
                  color={Colors.ui.textSecondary}
                />
              </TouchableOpacity>
            </View>
            <View style={styles.scheduleField}>
              <Text
                style={[
                  styles.scheduleLabel,
                  { color: Colors.ui.textSecondary },
                ]}
              >
                End time (last pin of the day)
              </Text>
              <TouchableOpacity
                style={[
                  styles.selectBox,
                  {
                    borderColor: Colors.ui.border,
                    backgroundColor: Colors.ui.card,
                  },
                ]}
                onPress={() => {
                  blurAllInputs();
                  openHourlyTimePicker?.("end");
                  if (Platform.OS === "ios")
                    setTimeout(() => scrollToEnd(), 100);
                }}
              >
                <Text
                  style={[
                    styles.selectBoxText,
                    { color: Colors.ui.textSecondary },
                  ]}
                >
                  {formatHourlyTime(recurrence.hourlyEndTime, tz)}
                </Text>
                <Feather
                  name="clock"
                  size={16}
                  color={Colors.ui.textSecondary}
                />
              </TouchableOpacity>
            </View>
          </>
        )}

        {isAnyStandardRecurrence && !isHourlyRecurrence && (
          <TimeField
            value={timePickerValue}
            error={timeValidationError}
            onPress={() => {
              setTimePickerVisible(true);
              if (Platform.OS === "ios") setTimeout(() => scrollToEnd(), 100);
            }}
          />
        )}

        {showsDaysToCompleteFields && (
          <RecurrenceScheduleFields
            recurrence={recurrence}
            setRecurrence={setRecurrence}
            isDaysToCompleteEditing={isDaysToCompleteEditing}
            setIsDaysToCompleteEditing={setIsDaysToCompleteEditing}
            maxDaysToComplete={getMaxDaysToComplete()}
          />
        )}

        {timeValidationError && (
          <View
            style={[
              styles.scheduleSummary,
              { backgroundColor: Colors.red.lightest },
            ]}
          >
            <Feather
              name="alert-triangle"
              size={16}
              color={Colors.red.medium}
            />
            <Text style={[styles.errorText, { color: Colors.red.medium }]}>
              {timeValidationError}
            </Text>
          </View>
        )}

        {!timeValidationError && (
          <View
            style={[
              styles.scheduleSummary,
              { backgroundColor: Colors.blue.lightest },
            ]}
          >
            <View style={styles.scheduleIconContainer}>
              <Feather name="info" size={16} color={Colors.blue.medium} />
            </View>
            <Text
              style={[
                styles.scheduleSummaryText,
                { color: Colors.blue.medium },
              ]}
            >
              {renderScheduleSummary()}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  scheduleGroup: {
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  scheduleCard: {
    gap: 16,
  },
  scheduleHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  labelDark: {
    fontSize: 14,
    fontWeight: "600",
  },
  scheduleField: {
    gap: 8,
  },
  scheduleLabel: {
    fontSize: 13,
    fontWeight: "500",
  },
  selectBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  selectBoxText: {
    fontSize: 14,
    fontWeight: "500",
  },
  scheduleSummary: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  scheduleIconContainer: {
    paddingTop: 1,
  },
  scheduleSummaryText: {
    flex: 1,
    fontSize: 12,
  },
  errorText: {
    fontSize: 13,
    lineHeight: 16,
    fontWeight: "500",
  },
});

export default RecurrenceSection;
