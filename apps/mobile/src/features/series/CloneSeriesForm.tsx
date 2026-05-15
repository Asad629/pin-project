import { Feather } from "@expo/vector-icons";
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { BottomButtonBar } from "shared/components/ui";
import { useThemeColors } from "src/hooks/useThemeColors";
import {
  FREQUENCY_OPTIONS,
  generateScheduleSummary,
  getFrequencyFlags,
} from "src/shared/recurringPins";
import { useLevels, useTimezone } from "src/stores/tenantStore";

dayjs.extend(utc);
dayjs.extend(timezone);

import type { Pin, RecurringSeries } from "@pin/contracts/entities";
import type { RecurrenceFrequency } from "@pin/contracts/pins";
import { cloneSeriesById } from "services/series";
import {
  AssignmentRow,
  CollapsibleSection,
  LocationInfoRow,
} from "shared/components";
import { toast } from "sonner-native";
import { EquipmentCard } from "src/features/equipment/components";
import { mixpanel } from "src/mixpanel";
import {
  useCloneSeriesActions,
  useCloneSeriesState,
} from "src/stores/cloneSeriesStore";
import { formatLocationWithLevel } from "src/utils/levels";

import CloningFromCard from "src/features/pin-details/components/CloneSeries/CloningFromCard";
import DetailsSection from "src/features/pin-details/components/CloneSeries/DetailsSection";
import ScheduleSettingsCard from "src/features/pin-details/components/CloneSeries/ScheduleSettingsCard";
import {
  AndroidDatePicker,
  AndroidTimePicker,
  DatePickerSheet,
  FrequencySelectorModal,
  FrequencySelectorSheet,
  TimePickerSheet,
} from "src/shared/components/series";

interface CloneSeriesFormProps {
  pinDetails?: Pin | null;
  series?: RecurringSeries | null;
  selectLocationRoute: string;
  selectAssigneeRoute: string;
  selectEquipmentRoute: string;
}

const CloneSeriesForm = ({
  pinDetails,
  series: seriesForClone,
  selectLocationRoute,
  selectAssigneeRoute,
  selectEquipmentRoute,
}: CloneSeriesFormProps) => {
  const Colors = useThemeColors();
  const router = useRouter();
  const tz = useTimezone();
  const levels = useLevels();
  const scrollViewRef = useRef<ScrollView>(null);
  const checklistInputRefs = useRef<{ [key: string]: any }>({});
  const hasInitialized = useRef(false);

  const state = useCloneSeriesState();
  const actions = useCloneSeriesActions();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isTimePickerOpen, setIsTimePickerOpen] = useState(false);
  const [isFrequencySheetOpen, setIsFrequencySheetOpen] = useState(false);
  const [isDaysToCompleteEditing, setIsDaysToCompleteEditing] = useState(false);
  const [newlyAddedItemIndex, setNewlyAddedItemIndex] = useState<number | null>(
    null,
  );

  const [tempDate, setTempDate] = useState(new Date());
  const [timePickerType, setTimePickerType] = useState<
    "time" | "hourlyStartTime" | "hourlyEndTime"
  >("time");
  const [timePickerValue, setTimePickerValue] = useState(() => {
    const today = dayjs().format("YYYY-MM-DD");
    const zonedTime = dayjs.tz(`${today} ${state.recurrence.time}`, tz);
    return zonedTime.local().toDate();
  });
  const [tempTimePickerValue, setTempTimePickerValue] =
    useState(timePickerValue);

  const frequencyFlags = getFrequencyFlags(state.recurrence.frequency);
  const frequencyLabel =
    FREQUENCY_OPTIONS.find((opt) => opt.value === state.recurrence.frequency)
      ?.label || "Daily";

  useEffect(() => {
    if (hasInitialized.current) return;

    const initTimePicker = (timeOfDay: string) => {
      const today = dayjs().format("YYYY-MM-DD");
      const zonedTime = dayjs.tz(`${today} ${timeOfDay}`, tz);
      const localTime = zonedTime.local();
      setTimePickerValue(localTime.toDate());
      setTempTimePickerValue(localTime.toDate());
    };

    if (state.isVisible && state.sourceRecurrenceId) {
      hasInitialized.current = true;
      mixpanel.track("Clone Series Modal Opened");
      initTimePicker(state.recurrence.time || "09:00");
    } else if (seriesForClone) {
      hasInitialized.current = true;
      actions.openModalFromSeries(seriesForClone);
      mixpanel.track("Clone Series Modal Opened");
      initTimePicker(seriesForClone.timeOfDay || "09:00");
    } else if (pinDetails) {
      hasInitialized.current = true;
      actions.openModal(pinDetails);
      mixpanel.track("Clone Series Modal Opened");
      initTimePicker(pinDetails.recurrence?.timeOfDay || "09:00");
    }
  }, [
    pinDetails,
    seriesForClone,
    actions,
    tz,
    state.isVisible,
    state.sourceRecurrenceId,
    state.recurrence.time,
  ]);

  useEffect(() => {
    if (newlyAddedItemIndex !== null && state.checklistItems.length > 0) {
      const newItem = state.checklistItems[newlyAddedItemIndex];
      if (newItem && checklistInputRefs.current[newItem.id]) {
        setTimeout(() => {
          checklistInputRefs.current[newItem.id]?.focus();
          setNewlyAddedItemIndex(null);
        }, 100);
      }
    }
  }, [newlyAddedItemIndex, state.checklistItems]);

  const handleCancel = useCallback(() => {
    hasInitialized.current = false;
    actions.closeModal();
    router.back();
  }, [actions, router]);

  const formatTime = (): string => {
    const localDate = timePickerValue;
    const hours = localDate.getHours();
    const minutes = localDate.getMinutes();
    const period = hours >= 12 ? "PM" : "AM";
    const displayHours = hours % 12 || 12;
    const displayMinutes = minutes.toString().padStart(2, "0");
    return `${displayHours}:${displayMinutes} ${period}`;
  };

  const getScheduleSummary = (): string => {
    return generateScheduleSummary(
      {
        frequency: state.recurrence.frequency,
        firstOccurrenceDate: state.recurrence.firstOccurrenceDate,
        daysToComplete: state.recurrence.daysToComplete,
        hourlyStartTime: state.recurrence.hourlyStartTime,
        hourlyEndTime: state.recurrence.hourlyEndTime,
      },
      { formatTime },
    );
  };

  const openDatePicker = () => {
    const currentDate = state.recurrence.firstOccurrenceDate;
    setTempDate(currentDate ? new Date(currentDate) : new Date());
    setIsDatePickerOpen(true);
  };

  const openTimePicker = (
    type: "time" | "hourlyStartTime" | "hourlyEndTime" = "time",
  ) => {
    setTimePickerType(type);

    if (type === "hourlyStartTime") {
      const time = state.recurrence.hourlyStartTime || "09:00";
      const today = dayjs().format("YYYY-MM-DD");
      const zonedTime = dayjs.tz(`${today} ${time}`, tz);
      setTempTimePickerValue(zonedTime.local().toDate());
    } else if (type === "hourlyEndTime") {
      const time = state.recurrence.hourlyEndTime || "17:00";
      const today = dayjs().format("YYYY-MM-DD");
      const zonedTime = dayjs.tz(`${today} ${time}`, tz);
      setTempTimePickerValue(zonedTime.local().toDate());
    } else {
      setTempTimePickerValue(timePickerValue);
    }
    setIsTimePickerOpen(true);
  };

  const openFrequencySheet = () => {
    setIsFrequencySheetOpen(true);
  };

  const handleDateChange = (_event: any, selectedDate?: Date) => {
    if (Platform.OS === "android") {
      setIsDatePickerOpen(false);
      if (selectedDate) {
        const isoDate = dayjs(selectedDate).startOf("day").toISOString();
        actions.setRecurrence({ firstOccurrenceDate: isoDate });
      }
    } else if (selectedDate) {
      setTempDate(selectedDate);
    }
  };

  const handleTimeChange = (_event: any, selectedTime?: Date) => {
    if (Platform.OS === "android") {
      setIsTimePickerOpen(false);
      if (selectedTime) {
        const isHourlyTime =
          timePickerType === "hourlyStartTime" ||
          timePickerType === "hourlyEndTime";

        const zonedTime = selectedTime.toLocaleString("en-US", {
          timeZone: tz,
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
        });

        if (isHourlyTime) {
          const [hour] = zonedTime.split(":");
          const timeString = `${hour}:00`;

          if (timePickerType === "hourlyStartTime") {
            actions.setRecurrence({ hourlyStartTime: timeString });
          } else {
            actions.setRecurrence({ hourlyEndTime: timeString });
          }
        } else {
          setTimePickerValue(selectedTime);
          actions.setRecurrence({ time: zonedTime });
        }
      }
    } else if (selectedTime) {
      setTempTimePickerValue(selectedTime);
    }
  };

  const confirmDateSelection = () => {
    const isoDate = dayjs(tempDate).startOf("day").toISOString();
    actions.setRecurrence({ firstOccurrenceDate: isoDate });
    setIsDatePickerOpen(false);
  };

  const confirmTimeSelection = () => {
    const isHourlyTime =
      timePickerType === "hourlyStartTime" ||
      timePickerType === "hourlyEndTime";

    const zonedTime = tempTimePickerValue.toLocaleString("en-US", {
      timeZone: tz,
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
    });

    if (isHourlyTime) {
      const [hour] = zonedTime.split(":");
      const timeString = `${hour}:00`;

      if (
        timePickerType === "hourlyStartTime" &&
        timeString === state.recurrence.hourlyEndTime
      ) {
        toast.warning("Start time cannot be the same as end time");
        setIsTimePickerOpen(false);
        return;
      }
      if (
        timePickerType === "hourlyEndTime" &&
        timeString === state.recurrence.hourlyStartTime
      ) {
        toast.warning("End time cannot be the same as start time");
        setIsTimePickerOpen(false);
        return;
      }

      if (timePickerType === "hourlyStartTime") {
        actions.setRecurrence({ hourlyStartTime: timeString });
      } else {
        actions.setRecurrence({ hourlyEndTime: timeString });
      }
    } else {
      setTimePickerValue(tempTimePickerValue);
      actions.setRecurrence({ time: zonedTime });
    }
    setIsTimePickerOpen(false);
  };

  const selectFrequency = (frequency: RecurrenceFrequency) => {
    const todayISO = dayjs().startOf("day").toISOString();

    let hourlyStartTime = state.recurrence.hourlyStartTime;
    let hourlyEndTime = state.recurrence.hourlyEndTime;

    if (frequency === "HOURLY") {
      const now = new Date();
      const timeString = now.toLocaleString("en-US", {
        timeZone: tz,
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
      });
      const [hourStr, minuteStr] = timeString.split(":");
      const currentHour = parseInt(hourStr, 10);
      const currentMinute = parseInt(minuteStr, 10);

      const startHour =
        currentMinute > 0 ? (currentHour + 1) % 24 : currentHour;
      const endHour = Math.min(startHour + 8, 23);
      hourlyStartTime = `${startHour.toString().padStart(2, "0")}:00`;
      hourlyEndTime = `${endHour.toString().padStart(2, "0")}:00`;
    }

    actions.setRecurrence({
      frequency,
      firstOccurrenceDate: todayISO,
      daysToComplete:
        frequency !== "DAILY" && frequency !== "HOURLY" ? 0 : undefined,
      hourlyStartTime,
      hourlyEndTime,
    });
    setIsFrequencySheetOpen(false);
  };

  const handleAddChecklistItem = () => {
    actions.addChecklistItem();
    setNewlyAddedItemIndex(state.checklistItems.length);
  };

  const isFormValid = (): boolean => {
    if (!state.pinName.trim()) return false;
    if (!state.recurrence.firstOccurrenceDate) return false;
    return true;
  };

  const handleCloneSeries = async () => {
    const recurrenceId = state.sourceRecurrenceId;
    if (!isFormValid() || !recurrenceId) {
      toast.warning("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await cloneSeriesById(recurrenceId, {
        title: state.pinName,
        location: state.location,
        equipmentId: state.equipmentId,
        assignee: state.assignee,
        recurrence: state.recurrence,
        checklistItems: state.checklistItems
          .filter((item) => item.text.trim())
          .map((item) => item.text),
      });

      const clonedRecurrenceId = response.data?.recurrenceId;

      mixpanel.track("Clone Series Created", {
        frequency: state.recurrence.frequency,
        hasLocation: !!state.location,
        hasEquipment: !!state.equipmentId,
        hasAssignee: !!state.assignee,
        checklistItemCount: state.checklistItems.filter((item) =>
          item.text.trim(),
        ).length,
      });

      toast.success("Series cloned successfully", {
        action: {
          label: "View",
          onClick: () =>
            router.replace(
              `/(protected)/series/${clonedRecurrenceId || recurrenceId}`,
            ),
        },
      });

      hasInitialized.current = false;
      actions.closeModal();
      router.back();
    } catch {
      toast.error("Failed to clone series. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!state.isVisible && !pinDetails) {
    return null;
  }

  return (
    <>
      <View
        style={[styles.container, { backgroundColor: Colors.ui.background }]}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          contentInsetAdjustmentBehavior="automatic"
        >
          {pinDetails && <CloningFromCard pinDetails={pinDetails} />}

          <View style={styles.formSection}>
            <Text
              style={[styles.formLabel, { color: Colors.ui.textSecondary }]}
            >
              Pin Title *
            </Text>
            <TextInput
              style={[
                styles.textInput,
                {
                  backgroundColor: Colors.ui.card,
                  borderColor: Colors.ui.border,
                  color: Colors.ui.text,
                },
              ]}
              value={state.pinName}
              onChangeText={actions.setPinName}
              placeholder="Enter pin name"
              placeholderTextColor={Colors.gray.placeholderText}
            />
          </View>

          <ScheduleSettingsCard
            recurrence={state.recurrence}
            frequencyFlags={frequencyFlags}
            isDaysToCompleteEditing={isDaysToCompleteEditing}
            setIsDaysToCompleteEditing={setIsDaysToCompleteEditing}
            formatTime={formatTime}
            getScheduleSummary={getScheduleSummary}
            openFrequencySheet={openFrequencySheet}
            openDatePicker={openDatePicker}
            openTimePicker={openTimePicker}
            setRecurrence={actions.setRecurrence}
            frequencyLabel={frequencyLabel}
          />

          <CollapsibleSection
            title="Checklist"
            titleStyle={styles.collapsibleTitle}
            containerStyle={{
              ...styles.cardBorder,
              borderColor: Colors.ui.border,
            }}
            count={
              state.checklistItems.length > 0
                ? state.checklistItems.length
                : undefined
            }
            defaultCollapsed={state.checklistItems.length === 0}
          >
            <View style={styles.checklistContainer}>
              {state.checklistItems.length === 0 ? (
                <TouchableOpacity
                  onPress={handleAddChecklistItem}
                  style={styles.emptyChecklist}
                >
                  <Feather
                    name="plus"
                    size={16}
                    color={Colors.ui.textSecondary}
                  />
                  <Text
                    style={[
                      styles.emptyChecklistText,
                      { color: Colors.gray.placeholderText },
                    ]}
                  >
                    Add item...
                  </Text>
                </TouchableOpacity>
              ) : (
                <>
                  {state.checklistItems.map((item, index) => (
                    <View
                      key={item.id}
                      style={[
                        styles.checklistItemRow,
                        { backgroundColor: Colors.ui.card },
                      ]}
                    >
                      <View style={styles.checkboxContainer}>
                        <View
                          style={[
                            styles.uncheckedBox,
                            { borderColor: Colors.ui.border },
                          ]}
                        />
                      </View>
                      <TextInput
                        ref={(ref) => {
                          checklistInputRefs.current[item.id] = ref;
                        }}
                        style={[
                          styles.checklistItemInput,
                          { color: Colors.ui.text },
                        ]}
                        value={item.text}
                        onChangeText={(text) =>
                          actions.updateChecklistItem(item.id, text)
                        }
                        placeholder={`Item ${index + 1}`}
                        placeholderTextColor={Colors.gray.placeholderText}
                      />
                      <TouchableOpacity
                        onPress={() => actions.removeChecklistItem(item.id)}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      >
                        <Feather
                          name="trash-2"
                          size={16}
                          color={Colors.ui.textSecondary}
                        />
                      </TouchableOpacity>
                    </View>
                  ))}
                  <TouchableOpacity
                    style={styles.addChecklistRow}
                    onPress={handleAddChecklistItem}
                  >
                    <Feather
                      name="plus"
                      size={20}
                      color={Colors.ui.textSecondary}
                    />
                    <Text
                      style={[
                        styles.addChecklistText,
                        { color: Colors.gray.placeholderText },
                      ]}
                    >
                      Add item...
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </CollapsibleSection>

          <AssignmentRow
            assignee={state.assignee?.user}
            assigneeName={state.assignee?.userName}
            department={state.assignee?.department}
            departmentName={state.assignee?.departmentName}
            onPress={() => router.push(selectAssigneeRoute as any)}
          />

          <View>
            <LocationInfoRow
              locationName={formatLocationWithLevel(
                state.location?.locationName || "",
                state.location?.levelId,
                levels,
              )}
              canViewLocation={!!state.location}
              onPress={() => {
                if (state.equipment) return;
                router.push(selectLocationRoute as any);
              }}
              disabled={!!state.equipment}
            />
            {state.equipment && (
              <Text
                style={[
                  styles.locationDisabledHint,
                  { color: Colors.ui.textSecondary },
                ]}
              >
                Remove equipment to change location
              </Text>
            )}
          </View>

          {state.equipment ? (
            <EquipmentCard
              equipment={state.equipment}
              onPress={() => router.push(selectEquipmentRoute as any)}
              onClear={() => actions.setEquipment(null)}
            />
          ) : (
            <TouchableOpacity
              style={[
                styles.emptyCard,
                {
                  backgroundColor: Colors.ui.card,
                  borderColor: Colors.ui.border,
                },
              ]}
              onPress={() => router.push(selectEquipmentRoute as any)}
            >
              <View style={styles.emptyCardContent}>
                <Text
                  style={[
                    styles.emptyCardLabel,
                    { color: Colors.ui.textSecondary },
                  ]}
                >
                  Equipment
                </Text>
                <Text
                  style={[
                    styles.emptyCardPlaceholder,
                    { color: Colors.gray.placeholderText },
                  ]}
                >
                  Select equipment
                </Text>
              </View>
              <Feather
                name="chevron-right"
                size={18}
                color={Colors.ui.textSecondary}
              />
            </TouchableOpacity>
          )}

          {pinDetails && <DetailsSection pinDetails={pinDetails} />}
        </ScrollView>

        <BottomButtonBar
          onCancel={handleCancel}
          onConfirm={handleCloneSeries}
          confirmText="Clone Series"
          confirmDisabled={!isFormValid()}
          isLoading={isSubmitting}
          variant="success"
        />
      </View>

      <AndroidDatePicker
        isOpen={isDatePickerOpen}
        tempDate={tempDate}
        onDateChange={handleDateChange}
      />
      <AndroidTimePicker
        isOpen={isTimePickerOpen}
        tempTime={tempTimePickerValue}
        onTimeChange={handleTimeChange}
        isHourlyPicker={
          timePickerType === "hourlyStartTime" ||
          timePickerType === "hourlyEndTime"
        }
      />

      <DatePickerSheet
        isOpen={isDatePickerOpen}
        tempDate={tempDate}
        title="First Pin Date"
        subtitle="When should the first pin be created?"
        onDateChange={handleDateChange}
        onCancel={() => setIsDatePickerOpen(false)}
        onConfirm={confirmDateSelection}
      />

      <TimePickerSheet
        isOpen={isTimePickerOpen}
        tempTime={tempTimePickerValue}
        onTimeChange={handleTimeChange}
        onCancel={() => setIsTimePickerOpen(false)}
        onConfirm={confirmTimeSelection}
        isHourlyPicker={
          timePickerType === "hourlyStartTime" ||
          timePickerType === "hourlyEndTime"
        }
      />

      <FrequencySelectorSheet
        isOpen={isFrequencySheetOpen}
        selectedFrequency={state.recurrence.frequency}
        onSelectFrequency={selectFrequency}
        onClose={() => setIsFrequencySheetOpen(false)}
      />

      <FrequencySelectorModal
        isOpen={isFrequencySheetOpen}
        selectedFrequency={state.recurrence.frequency}
        onSelectFrequency={selectFrequency}
        onClose={() => setIsFrequencySheetOpen(false)}
      />
    </>
  );
};

export default CloneSeriesForm;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 16,
  },
  formSection: {
    gap: 8,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: "500",
  },
  textInput: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  cardBorder: {
    borderWidth: 1,
  },
  collapsibleTitle: {
    fontWeight: "400",
  },
  checklistContainer: {
    gap: 0,
  },
  emptyChecklist: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 16,
  },
  emptyChecklistText: {
    fontSize: 14,
  },
  checklistItemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 12,
    minHeight: 48,
  },
  checkboxContainer: {
    paddingTop: 2,
  },
  uncheckedBox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
  },
  checklistItemInput: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  addChecklistRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: 8,
    paddingVertical: 12,
  },
  addChecklistText: {
    fontSize: 14,
  },
  emptyCard: {
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  emptyCardContent: {
    flex: 1,
    gap: 12,
  },
  emptyCardLabel: {
    fontSize: 14,
  },
  emptyCardPlaceholder: {
    fontSize: 14,
    fontWeight: "500",
  },
  locationDisabledHint: {
    fontSize: 12,
    marginTop: 6,
    marginLeft: 4,
  },
});
