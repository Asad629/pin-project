import { Feather } from "@expo/vector-icons";
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import React, { useMemo } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import type { FrequencyFlags } from "src/shared/recurringPins";
import {
  formatRelativeDate,
  getDaysToCompleteFriendlyText,
  MAX_DAYS_TO_COMPLETE,
} from "src/shared/recurringPins";
import type { CloneRecurrenceSettings } from "src/stores/cloneSeriesStore";
import { useTimezone } from "src/stores/tenantStore";

dayjs.extend(utc);
dayjs.extend(timezone);

interface ScheduleSettingsCardProps {
  recurrence: CloneRecurrenceSettings;
  frequencyFlags: FrequencyFlags;
  isDaysToCompleteEditing: boolean;
  setIsDaysToCompleteEditing: (editing: boolean) => void;
  formatTime: () => string;
  getScheduleSummary: () => string;
  openFrequencySheet: () => void;
  openDatePicker: () => void;
  openTimePicker: (type?: "time" | "hourlyStartTime" | "hourlyEndTime") => void;
  setRecurrence: (updates: Partial<CloneRecurrenceSettings>) => void;
  frequencyLabel: string;
}

const ScheduleSettingsCard = ({
  recurrence,
  frequencyFlags,
  isDaysToCompleteEditing,
  setIsDaysToCompleteEditing,
  formatTime,
  getScheduleSummary,
  openFrequencySheet,
  openDatePicker,
  openTimePicker,
  setRecurrence,
  frequencyLabel,
}: ScheduleSettingsCardProps) => {
  const Colors = useThemeColors();
  const tz = useTimezone();

  const maxDaysToComplete = useMemo(() => {
    if (frequencyFlags.isYearly) return MAX_DAYS_TO_COMPLETE.YEARLY;
    if (frequencyFlags.isEvery6Months)
      return MAX_DAYS_TO_COMPLETE.EVERY_6_MONTHS;
    if (frequencyFlags.isEvery3Months)
      return MAX_DAYS_TO_COMPLETE.EVERY_3_MONTHS;
    if (frequencyFlags.isMonthly) return MAX_DAYS_TO_COMPLETE.MONTHLY;
    if (frequencyFlags.isBiweekly) return MAX_DAYS_TO_COMPLETE.BIWEEKLY;
    return MAX_DAYS_TO_COMPLETE.WEEKLY;
  }, [frequencyFlags]);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: Colors.ui.card, borderColor: Colors.ui.separator },
      ]}
    >
      <View style={styles.header}>
        <Feather name="calendar" size={16} color={Colors.blue.medium} />
        <Text style={[styles.headerText, { color: Colors.ui.text }]}>
          Schedule Settings
        </Text>
      </View>

      <View style={styles.field}>
        <Text style={[styles.label, { color: Colors.ui.textSecondary }]}>
          Frequency
        </Text>
        <TouchableOpacity
          style={[
            styles.selectBox,
            {
              backgroundColor: Colors.ui.background,
              borderColor: Colors.ui.separator,
            },
          ]}
          onPress={openFrequencySheet}
        >
          <Text style={[styles.selectBoxText, { color: Colors.ui.text }]}>
            {frequencyLabel}
          </Text>
          <Feather
            name="chevron-down"
            size={16}
            color={Colors.ui.textSecondary}
          />
        </TouchableOpacity>
      </View>

      {frequencyFlags.isHourly && (
        <>
          <View style={styles.field}>
            <Text style={[styles.label, { color: Colors.ui.textSecondary }]}>
              When should the first pin be created?
            </Text>
            <TouchableOpacity
              style={[
                styles.selectBox,
                {
                  backgroundColor: Colors.ui.background,
                  borderColor: Colors.ui.separator,
                },
              ]}
              onPress={openDatePicker}
            >
              <Text
                style={[
                  styles.selectBoxText,
                  { color: Colors.ui.text },
                  !recurrence.firstOccurrenceDate && {
                    color: Colors.ui.textMuted,
                  },
                ]}
              >
                {formatRelativeDate(recurrence.firstOccurrenceDate)}
              </Text>
              <Feather
                name="calendar"
                size={16}
                color={Colors.ui.textSecondary}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: Colors.ui.textSecondary }]}>
              Start time
            </Text>
            <TouchableOpacity
              style={[
                styles.selectBox,
                {
                  backgroundColor: Colors.ui.background,
                  borderColor: Colors.ui.separator,
                },
              ]}
              onPress={() => openTimePicker("hourlyStartTime")}
            >
              <Text style={[styles.selectBoxText, { color: Colors.ui.text }]}>
                {recurrence.hourlyStartTime
                  ? dayjs
                      .tz(
                        `${dayjs().format("YYYY-MM-DD")} ${recurrence.hourlyStartTime}`,
                        tz,
                      )
                      .local()
                      .format("h:mm A")
                  : "9:00 AM"}
              </Text>
              <Feather name="clock" size={16} color={Colors.ui.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: Colors.ui.textSecondary }]}>
              End time
            </Text>
            <TouchableOpacity
              style={[
                styles.selectBox,
                {
                  backgroundColor: Colors.ui.background,
                  borderColor: Colors.ui.separator,
                },
              ]}
              onPress={() => openTimePicker("hourlyEndTime")}
            >
              <Text style={[styles.selectBoxText, { color: Colors.ui.text }]}>
                {recurrence.hourlyEndTime
                  ? dayjs
                      .tz(
                        `${dayjs().format("YYYY-MM-DD")} ${recurrence.hourlyEndTime}`,
                        tz,
                      )
                      .local()
                      .format("h:mm A")
                  : "5:00 PM"}
              </Text>
              <Feather name="clock" size={16} color={Colors.ui.textSecondary} />
            </TouchableOpacity>
          </View>
        </>
      )}

      {frequencyFlags.isDaily && (
        <>
          <View style={styles.field}>
            <Text style={[styles.label, { color: Colors.ui.textSecondary }]}>
              When should the first pin be created?
            </Text>
            <TouchableOpacity
              style={[
                styles.selectBox,
                {
                  backgroundColor: Colors.ui.background,
                  borderColor: Colors.ui.separator,
                },
              ]}
              onPress={openDatePicker}
            >
              <Text
                style={[
                  styles.selectBoxText,
                  { color: Colors.ui.text },
                  !recurrence.firstOccurrenceDate && {
                    color: Colors.ui.textMuted,
                  },
                ]}
              >
                {formatRelativeDate(recurrence.firstOccurrenceDate)}
              </Text>
              <Feather
                name="calendar"
                size={16}
                color={Colors.ui.textSecondary}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: Colors.ui.textSecondary }]}>
              Time
            </Text>
            <TouchableOpacity
              style={[
                styles.selectBox,
                {
                  backgroundColor: Colors.ui.background,
                  borderColor: Colors.ui.separator,
                },
              ]}
              onPress={() => openTimePicker()}
            >
              <Text style={[styles.selectBoxText, { color: Colors.ui.text }]}>
                {formatTime()}
              </Text>
              <Feather name="clock" size={16} color={Colors.ui.textSecondary} />
            </TouchableOpacity>
          </View>
        </>
      )}

      {frequencyFlags.usesDaysToComplete && (
        <>
          <View style={styles.field}>
            <Text style={[styles.label, { color: Colors.ui.textSecondary }]}>
              When should the first pin be created?
            </Text>
            <TouchableOpacity
              style={[
                styles.selectBox,
                {
                  backgroundColor: Colors.ui.background,
                  borderColor: Colors.ui.separator,
                },
              ]}
              onPress={openDatePicker}
            >
              <Text
                style={[
                  styles.selectBoxText,
                  { color: Colors.ui.text },
                  !recurrence.firstOccurrenceDate && {
                    color: Colors.ui.textMuted,
                  },
                ]}
              >
                {formatRelativeDate(recurrence.firstOccurrenceDate)}
              </Text>
              <Feather
                name="calendar"
                size={16}
                color={Colors.ui.textSecondary}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: Colors.ui.textSecondary }]}>
              Days to complete (after creation)
            </Text>
            {isDaysToCompleteEditing ? (
              <TextInput
                style={[
                  styles.daysInput,
                  {
                    backgroundColor: Colors.ui.background,
                    color: Colors.ui.text,
                    borderColor: Colors.ui.separator,
                  },
                ]}
                value={recurrence.daysToComplete?.toString() || ""}
                onChangeText={(text) => {
                  const num = parseInt(text, 10);
                  if (text === "") {
                    setRecurrence({ daysToComplete: undefined });
                  } else if (
                    !isNaN(num) &&
                    num >= 0 &&
                    num <= maxDaysToComplete
                  ) {
                    setRecurrence({ daysToComplete: num });
                  }
                }}
                onBlur={() => {
                  if (recurrence.daysToComplete === undefined) {
                    setRecurrence({ daysToComplete: 0 });
                  }
                  setIsDaysToCompleteEditing(false);
                }}
                keyboardType="number-pad"
                placeholder={`0-${maxDaysToComplete}`}
                placeholderTextColor={Colors.ui.textMuted}
                maxLength={String(maxDaysToComplete).length}
                autoFocus
              />
            ) : (
              <TouchableOpacity
                style={[
                  styles.selectBox,
                  {
                    backgroundColor: Colors.ui.background,
                    borderColor: Colors.ui.separator,
                  },
                ]}
                onPress={() => {
                  setRecurrence({ daysToComplete: undefined });
                  setIsDaysToCompleteEditing(true);
                }}
              >
                <Text style={[styles.selectBoxText, { color: Colors.ui.text }]}>
                  {getDaysToCompleteFriendlyText(recurrence.daysToComplete)}
                </Text>
                <Feather
                  name="edit-2"
                  size={16}
                  color={Colors.ui.textSecondary}
                />
              </TouchableOpacity>
            )}
          </View>
        </>
      )}

      <View style={[styles.summary, { backgroundColor: Colors.iconBg.blue }]}>
        <View style={styles.summaryIcon}>
          <Feather name="info" size={16} color={Colors.blue.medium} />
        </View>
        <Text style={[styles.summaryText, { color: Colors.blue.medium }]}>
          {getScheduleSummary()}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 16,
    gap: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerText: {
    fontSize: 14,
    fontWeight: "600",
  },
  field: {
    gap: 8,
  },
  label: {
    fontSize: 13,
  },
  selectBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  selectBoxText: {
    fontSize: 14,
    fontWeight: "500",
  },
  daysInput: {
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    fontWeight: "500",
    borderWidth: 1,
  },
  summary: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  summaryIcon: {
    paddingTop: 1,
  },
  summaryText: {
    flex: 1,
    fontSize: 12,
  },
});

export default ScheduleSettingsCard;
