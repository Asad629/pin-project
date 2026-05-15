import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import type { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import dayjs from "dayjs";
import tz from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { updateScheduleById } from "services/series";
import { TimeField } from "shared/components/schedule";
import { BottomButtonBar, OptionCard } from "shared/components/ui";
import { toast } from "sonner-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import {
  AndroidDatePicker,
  AndroidTimePicker,
  DatePickerSheet,
  TimePickerSheet,
} from "src/shared/components/series";
import {
  formatFrequencyLabel,
  formatRecurrenceSummary,
  getFrequencyFlags,
} from "src/shared/recurringPins";
import { useTimezone } from "src/stores/tenantStore";
import type { RecurrenceScheduleData } from "./types";

dayjs.extend(utc);
dayjs.extend(tz);

interface EditScheduleFormProps {
  recurrenceData: RecurrenceScheduleData;
  onSaved: () => void;
  onCancel: () => void;
}

export default function EditScheduleForm({
  recurrenceData,
  onSaved,
  onCancel,
}: EditScheduleFormProps) {
  const Colors = useThemeColors();
  const timezone = useTimezone();

  const currentTimeOfDay = recurrenceData.timeOfDay ?? "09:00";

  const [selectedTime, setSelectedTime] = useState(new Date());
  const [isSaving, setIsSaving] = useState(false);
  const [isTimePickerVisible, setIsTimePickerVisible] = useState(false);
  const [tempTimePickerValue, setTempTimePickerValue] = useState(new Date());

  const [selectedCreationDate, setSelectedCreationDate] = useState(new Date());
  const [isDatePickerVisible, setIsDatePickerVisible] = useState(false);
  const [tempDatePickerValue, setTempDatePickerValue] = useState(new Date());

  const frequency = recurrenceData.frequency;
  const frequencyFlags = getFrequencyFlags(frequency);
  const isHourlyFrequency = frequencyFlags.isHourly;
  const isNonDailyFrequency = frequencyFlags.usesDaysToComplete;
  const isMonthlyAnchored =
    frequency === "MONTHLY" ||
    frequency === "EVERY_3_MONTHS" ||
    frequency === "EVERY_6_MONTHS" ||
    frequency === "YEARLY";
  const hasGeneratedInstances = (recurrenceData.occurrenceCount ?? 0) > 0;
  const scheduleLocked = isMonthlyAnchored && hasGeneratedInstances;
  const originalDaysToComplete = recurrenceData.daysToComplete ?? 0;
  const [selectedDaysToComplete, setSelectedDaysToComplete] = useState(
    originalDaysToComplete,
  );
  const daysToComplete = selectedDaysToComplete;

  useEffect(() => {
    mixpanel.track("Recurring Pin Action", {
      action: "Edit Schedule Modal Opened",
    });

    const today = dayjs().format("YYYY-MM-DD");
    const zonedTime = dayjs.tz(`${today} ${currentTimeOfDay}`, timezone);
    const localTime = zonedTime.local();
    setSelectedTime(localTime.toDate());

    if (isNonDailyFrequency && recurrenceData.nextOccurrence) {
      const next = dayjs(recurrenceData.nextOccurrence).tz(timezone);
      setSelectedCreationDate(next.toDate());
    }
  }, [
    currentTimeOfDay,
    isNonDailyFrequency,
    recurrenceData.nextOccurrence,
    timezone,
  ]);

  const currentSchedule = formatRecurrenceSummary(
    recurrenceData,
    false,
    true,
    timezone,
  );
  const frequencyDisplay = formatFrequencyLabel(frequency);

  const formatTime = (date: Date) => dayjs(date).format("hh:mm A");

  const getNewSchedulePreview = () => {
    if (isNonDailyFrequency) {
      const dateStr = dayjs(selectedCreationDate).format("MMM D");
      if (daysToComplete === 0) {
        return `${frequencyDisplay} at ${formatTime(selectedTime)} starting ${dateStr}, due same day`;
      }
      return `${frequencyDisplay} at ${formatTime(selectedTime)} starting ${dateStr}, due ${daysToComplete} day${daysToComplete === 1 ? "" : "s"} later`;
    }
    return `${frequencyDisplay} at ${formatTime(selectedTime)}`;
  };

  const newSchedulePreview = getNewSchedulePreview();
  const effectiveDate = dayjs().format("MMMM D, YYYY");

  const handleTimeChange = (_event: DateTimePickerEvent, date?: Date) => {
    if (date) setTempTimePickerValue(date);
  };

  const handleTimeConfirm = () => {
    setSelectedTime(tempTimePickerValue);
    setIsTimePickerVisible(false);
    mixpanel.track("Recurring Pin Action", { action: "Schedule Time Changed" });
  };

  const handleDateChange = (_event: DateTimePickerEvent, date?: Date) => {
    if (date) setTempDatePickerValue(date);
  };

  const handleDateConfirm = () => {
    setSelectedCreationDate(tempDatePickerValue);
    setIsDatePickerVisible(false);
    mixpanel.track("Recurring Pin Action", {
      action: "Schedule Creation Date Changed",
    });
  };

  const handleSaveChanges = async () => {
    try {
      setIsSaving(true);
      mixpanel.track("Recurring Pin Action", {
        action: "Save Schedule Changes",
      });

      const timeString = selectedTime.toLocaleString("en-US", {
        timeZone: timezone,
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
      });

      const effectiveDateISO = dayjs().toISOString();
      const newCreationDateISO =
        isNonDailyFrequency && !scheduleLocked
          ? dayjs(selectedCreationDate).startOf("day").toISOString()
          : undefined;
      const newDaysToComplete =
        isNonDailyFrequency && selectedDaysToComplete !== originalDaysToComplete
          ? selectedDaysToComplete
          : undefined;

      await updateScheduleById(
        recurrenceData.id,
        timeString,
        effectiveDateISO,
        newCreationDateISO,
        newDaysToComplete,
      );

      toast.success("Schedule updated successfully");
      onSaved();
    } catch {
      toast.error("Failed to update schedule. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const selectedTimeInTZ = selectedTime.toLocaleString("en-US", {
    timeZone: timezone,
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
  });
  const hasTimeChanged =
    !scheduleLocked && selectedTimeInTZ !== currentTimeOfDay;

  const hasCreationDateChanged = (() => {
    if (
      !isNonDailyFrequency ||
      scheduleLocked ||
      !recurrenceData.nextOccurrence
    )
      return false;
    const original = dayjs(recurrenceData.nextOccurrence)
      .tz(timezone)
      .format("YYYY-MM-DD");
    const next = dayjs(selectedCreationDate).format("YYYY-MM-DD");
    return original !== next;
  })();

  const hasDaysToCompleteChanged =
    isNonDailyFrequency && selectedDaysToComplete !== originalDaysToComplete;
  const hasChanged = isHourlyFrequency
    ? false
    : isNonDailyFrequency
      ? hasCreationDateChanged || hasTimeChanged || hasDaysToCompleteChanged
      : hasTimeChanged;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <View style={styles.contentWrapper}>
        <ScrollView
          style={[
            styles.contentContainer,
            { backgroundColor: Colors.ui.background },
          ]}
          contentContainerStyle={styles.scrollContent}
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View
            style={[
              styles.currentScheduleSection,
              { backgroundColor: Colors.blue.lightest },
            ]}
          >
            <View style={styles.iconContainer}>
              <Feather name="calendar" size={20} color={Colors.blue.medium} />
            </View>
            <View style={styles.content}>
              <Text
                style={[styles.sectionLabel, { color: Colors.blue.medium }]}
              >
                CURRENT SCHEDULE
              </Text>
              <Text style={[styles.scheduleText, { color: Colors.ui.text }]}>
                {currentSchedule}
              </Text>
            </View>
          </View>

          <View style={styles.formSection}>
            <Text
              style={[styles.formLabel, { color: Colors.ui.textSecondary }]}
            >
              Frequency
            </Text>
            <View
              style={[
                styles.lockedInput,
                {
                  borderColor: Colors.ui.border,
                  backgroundColor: Colors.ui.card,
                },
              ]}
            >
              <Text
                style={[
                  styles.lockedInputText,
                  { color: Colors.ui.textSecondary },
                ]}
              >
                {frequencyDisplay}
              </Text>
              <Feather name="lock" size={16} color={Colors.ui.textSecondary} />
            </View>
          </View>

          {!isHourlyFrequency && (
            <TimeField
              value={selectedTime}
              disabled={scheduleLocked}
              onPress={() => {
                setTempTimePickerValue(selectedTime);
                setIsTimePickerVisible(true);
              }}
            />
          )}

          {isNonDailyFrequency && (
            <>
              <View style={styles.formSection}>
                <Text
                  style={[styles.formLabel, { color: Colors.ui.textSecondary }]}
                >
                  Creation Date
                </Text>
                {scheduleLocked ? (
                  <View
                    style={[
                      styles.lockedInput,
                      {
                        borderColor: Colors.ui.border,
                        backgroundColor: Colors.ui.card,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.lockedInputText,
                        { color: Colors.ui.textSecondary },
                      ]}
                    >
                      {dayjs(selectedCreationDate).format("MMMM D, YYYY")}
                    </Text>
                    <Feather
                      name="lock"
                      size={16}
                      color={Colors.ui.textSecondary}
                    />
                  </View>
                ) : (
                  <TouchableOpacity
                    style={[
                      styles.timeInput,
                      {
                        borderColor: Colors.ui.border,
                        backgroundColor: Colors.ui.card,
                      },
                    ]}
                    onPress={() => {
                      setTempDatePickerValue(selectedCreationDate);
                      setIsDatePickerVisible(true);
                    }}
                  >
                    <Text
                      style={[styles.timeInputText, { color: Colors.ui.text }]}
                    >
                      {dayjs(selectedCreationDate).format("MMMM D, YYYY")}
                    </Text>
                    <Feather
                      name="calendar"
                      size={16}
                      color={Colors.ui.textSecondary}
                    />
                  </TouchableOpacity>
                )}
                {scheduleLocked && (
                  <Text
                    style={[
                      styles.helperText,
                      { color: Colors.ui.textSecondary },
                    ]}
                  >
                    Creation date cannot be changed after instances have been
                    generated.
                  </Text>
                )}
              </View>

              <View style={styles.formSection}>
                <Text
                  style={[styles.formLabel, { color: Colors.ui.textSecondary }]}
                >
                  Days to complete
                </Text>
                <View
                  style={[
                    styles.timeInput,
                    {
                      borderColor: Colors.ui.border,
                      backgroundColor: Colors.ui.card,
                    },
                  ]}
                >
                  <TextInput
                    style={[
                      styles.timeInputText,
                      { color: Colors.ui.text, flex: 1 },
                    ]}
                    value={selectedDaysToComplete.toString()}
                    onChangeText={(text) => {
                      if (text === "") {
                        setSelectedDaysToComplete(0);
                      } else {
                        const num = parseInt(text, 10);
                        if (!isNaN(num) && num >= 0 && num <= 365) {
                          setSelectedDaysToComplete(num);
                        }
                      }
                    }}
                    keyboardType="number-pad"
                    placeholder="0"
                    placeholderTextColor={Colors.ui.textSecondary}
                    selectTextOnFocus
                  />
                  <Text
                    style={[
                      styles.timeInputText,
                      { color: Colors.ui.textSecondary },
                    ]}
                  >
                    {selectedDaysToComplete === 0
                      ? "Due same day"
                      : selectedDaysToComplete === 1
                        ? "day"
                        : "days"}
                  </Text>
                </View>
              </View>
            </>
          )}

          <View
            style={[
              styles.previewSection,
              { backgroundColor: Colors.blue.lightest },
            ]}
          >
            <MaterialCommunityIcons
              name="calendar-refresh"
              size={20}
              color={Colors.blue.medium}
            />
            <Text style={[styles.previewText, { color: Colors.blue.medium }]}>
              New schedule: {newSchedulePreview}
            </Text>
          </View>

          <View style={styles.applyChangesSection}>
            <Text
              style={[styles.sectionTitle, { color: Colors.ui.textSecondary }]}
            >
              Apply changes to:
            </Text>
            <OptionCard
              icon="calendar"
              iconColor={Colors.blue.medium}
              iconBackgroundColor={Colors.blue.lightest}
              title="This and all future instances"
              description={`Changes apply to ${effectiveDate} and all future occurrences`}
              variant="selection"
              selected={true}
              accessory="checkbox"
            />
            <View
              style={[
                styles.infoBox,
                {
                  borderColor: Colors.ui.border,
                  backgroundColor: Colors.ui.card,
                },
              ]}
            >
              <Feather name="info" size={16} color={Colors.ui.textSecondary} />
              <Text
                style={[styles.infoText, { color: Colors.ui.textSecondary }]}
              >
                Past instances will not be affected by your changes
              </Text>
            </View>
          </View>
        </ScrollView>
      </View>

      <AndroidTimePicker
        isOpen={isTimePickerVisible}
        tempTime={tempTimePickerValue}
        onTimeChange={(event, date) => {
          if (event.type === "dismissed") {
            setIsTimePickerVisible(false);
            return;
          }
          if (date && event.type === "set") {
            setSelectedTime(date);
            setIsTimePickerVisible(false);
            mixpanel.track("Recurring Pin Action", {
              action: "Schedule Time Changed",
            });
          }
        }}
      />

      <TimePickerSheet
        isOpen={isTimePickerVisible}
        tempTime={tempTimePickerValue}
        onTimeChange={handleTimeChange}
        onCancel={() => setIsTimePickerVisible(false)}
        onConfirm={handleTimeConfirm}
      />

      <AndroidDatePicker
        isOpen={isDatePickerVisible}
        tempDate={tempDatePickerValue}
        onDateChange={(event, date) => {
          if (event.type === "dismissed") {
            setIsDatePickerVisible(false);
            return;
          }
          if (date && event.type === "set") {
            setSelectedCreationDate(date);
            setIsDatePickerVisible(false);
            mixpanel.track("Recurring Pin Action", {
              action: "Schedule Creation Date Changed",
            });
          }
        }}
      />

      <DatePickerSheet
        isOpen={isDatePickerVisible}
        tempDate={tempDatePickerValue}
        title="Select Creation Date"
        subtitle="When should this pin be created?"
        onDateChange={handleDateChange}
        onCancel={() => setIsDatePickerVisible(false)}
        onConfirm={handleDateConfirm}
      />

      <BottomButtonBar
        onCancel={onCancel}
        onConfirm={handleSaveChanges}
        confirmText="Save Changes"
        confirmDisabled={!hasChanged}
        isLoading={isSaving}
        variant="primary"
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentWrapper: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
    gap: 16,
  },
  currentScheduleSection: {
    flexDirection: "row",
    alignItems: "flex-start",
    borderRadius: 10,
    padding: 16,
    gap: 12,
  },
  iconContainer: {
    alignItems: "center",
    justifyContent: "flex-start",
  },
  content: {
    flex: 1,
    gap: 4,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  scheduleText: {
    fontSize: 16,
    fontWeight: "600",
  },
  formSection: {
    gap: 8,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: "500",
  },
  lockedInput: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  lockedInputText: {
    fontSize: 14,
    fontWeight: "500",
  },
  timeInput: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  timeInputText: {
    fontSize: 14,
    fontWeight: "500",
  },
  previewSection: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    padding: 14,
    gap: 10,
  },
  previewText: {
    fontSize: 14,
    fontWeight: "500",
    flex: 1,
  },
  applyChangesSection: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 8,
  },
  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "400",
  },
  helperText: {
    fontSize: 12,
    fontWeight: "400",
  },
});
