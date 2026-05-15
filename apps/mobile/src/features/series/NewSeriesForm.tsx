import { Feather, Ionicons } from "@expo/vector-icons";
import type { RecurrenceFrequency } from "@pin/contracts/pins";
import DateTimePicker from "@react-native-community/datetimepicker";
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import { useNavigation, useRouter } from "expo-router";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { PinAttachments } from "shared/components/Images";
import { FloatingActionButton, ToggleField } from "shared/components/ui";
import AssigneeSection from "src/features/create-pin/components/AssigneeSection";
import ChecklistItem from "src/features/create-pin/components/ChecklistItem";
import { EquipmentCard } from "src/features/equipment/components";
import { useEquipment } from "src/hooks/equipment";
import { useCreateSeries } from "src/hooks/series";
import { useThemeColors } from "src/hooks/useThemeColors";
import {
  AndroidDatePicker,
  DatePickerSheet,
  FrequencySelectorModal,
  FrequencySelectorSheet,
} from "src/shared/components/series";
import {
  formatRelativeDate,
  FREQUENCY_OPTIONS,
  generateScheduleSummary,
  getDaysToCompleteFriendlyText,
  getFrequencyFlags,
} from "src/shared/recurringPins";
import {
  useNewSeriesActions,
  useNewSeriesState,
} from "src/stores/newSeriesStore";
import { useTimezone } from "src/stores/tenantStore";
import { useUserProfile } from "src/stores/userProfileStore";
import useSeriesImageAnalysis from "./useSeriesImageAnalysis";

dayjs.extend(utc);
dayjs.extend(timezone);

export default function NewSeriesForm() {
  const Colors = useThemeColors();
  const router = useRouter();
  const navigation = useNavigation();
  const tz = useTimezone();
  const scrollViewRef = useRef<ScrollView>(null);
  const currentUser = useUserProfile();

  const state = useNewSeriesState();
  const actions = useNewSeriesActions();
  const { data: equipment } = useEquipment();
  const {
    submitSeries,
    isLoading: isSubmitting,
    isFormValid,
  } = useCreateSeries();
  const {
    isAnalyzing,
    aiSuggested,
    analysisError,
    captureAndAnalyze,
    clearSuggestions,
    clearAnalysisError,
  } = useSeriesImageAnalysis();

  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isFrequencySheetOpen, setIsFrequencySheetOpen] = useState(false);
  const [isDaysToCompleteEditing, setIsDaysToCompleteEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [androidTimePickerField, setAndroidTimePickerField] = useState<
    "time" | "hourlyStartTime" | "hourlyEndTime" | null
  >(null);

  const [tempDate, setTempDate] = useState(new Date());

  const timeToDate = (timeStr: string): Date => {
    const today = dayjs().format("YYYY-MM-DD");
    return dayjs.tz(`${today} ${timeStr}`, tz).local().toDate();
  };

  const handleInlineTimeChange = (
    field: "time" | "hourlyStartTime" | "hourlyEndTime",
    _event: any,
    date?: Date,
  ) => {
    if (!date) return;
    const isHourly = field === "hourlyStartTime" || field === "hourlyEndTime";
    const zonedTime = date.toLocaleString("en-US", {
      timeZone: tz,
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
    });
    if (isHourly) {
      const [hour] = zonedTime.split(":");
      actions.setRecurrence({ [field]: `${hour}:00` });
    } else {
      actions.setRecurrence({ time: zonedTime });
    }
    if (Platform.OS === "android") {
      setAndroidTimePickerField(null);
    }
  };

  const frequencyFlags = getFrequencyFlags(state.recurrence.frequency);
  const frequencyLabel =
    FREQUENCY_OPTIONS.find((opt) => opt.value === state.recurrence.frequency)
      ?.label || "Daily";

  useEffect(() => {
    actions.resetState();
    if (currentUser) {
      actions.setFollowers([currentUser]);
    }
  }, []);

  useEffect(() => {
    if (!aiSuggested || state.checklistItems.length === 0) return;
    actions.setToggleVisibility("checklist", true);
  }, [actions, aiSuggested, state.checklistItems.length]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={captureAndAnalyze} disabled={isAnalyzing}>
          <Ionicons
            name="sparkles-sharp"
            size={22}
            color={isAnalyzing ? Colors.ui.border : Colors.purple.medium}
          />
        </TouchableOpacity>
      ),
    });
  }, [navigation, captureAndAnalyze, isAnalyzing, Colors]);

  const selectedEquipment = state.equipmentId
    ? (equipment?.find((eq) => eq.id === state.equipmentId) ?? state.equipment)
    : null;
  const hasEquipmentLocation =
    selectedEquipment?.locationId && selectedEquipment?.location;

  const formatTime = (): string => {
    const date = timeToDate(state.recurrence.time);
    const hours = date.getHours();
    const minutes = date.getMinutes();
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

  const handleDateChange = (_event: any, selectedDate?: Date) => {
    if (Platform.OS === "android") {
      setIsDatePickerOpen(false);
      if (selectedDate) {
        actions.setRecurrence({
          firstOccurrenceDate: dayjs(selectedDate).startOf("day").toISOString(),
        });
      }
    } else if (selectedDate) {
      setTempDate(selectedDate);
    }
  };

  const confirmDateSelection = () => {
    actions.setRecurrence({
      firstOccurrenceDate: dayjs(tempDate).startOf("day").toISOString(),
    });
    setIsDatePickerOpen(false);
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

  const selectLocationHandler = async () => {
    if (hasEquipmentLocation && selectedEquipment?.location) {
      const coords = selectedEquipment.coordinates?.split(",");
      await submitSeries({
        coordinates: coords
          ? {
              latitude: parseFloat(coords[0]),
              longitude: parseFloat(coords[1]),
            }
          : null,
        levelId: selectedEquipment.levelId || "",
        mappedinLocationId: selectedEquipment.location.mappedinLocationId,
      });
    } else {
      router.push("/(protected)/series/new/select-location");
    }
  };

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
          showsVerticalScrollIndicator={false}
        >
          {aiSuggested && !isAnalyzing && (
            <View
              style={[
                styles.aiSuggestedBanner,
                {
                  backgroundColor: Colors.purple.light,
                  borderColor: Colors.purple.border,
                },
              ]}
            >
              <Ionicons
                name="sparkles"
                size={14}
                color={Colors.purple.medium}
              />
              <Text
                style={[
                  styles.aiSuggestedText,
                  { color: Colors.purple.medium },
                ]}
              >
                AI suggested fields applied
              </Text>
              <TouchableOpacity onPress={clearSuggestions} hitSlop={8}>
                <Text
                  style={[
                    styles.aiClearButton,
                    { color: Colors.purple.medium },
                  ]}
                >
                  Clear
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.titleContainer}>
            <View style={styles.titleRow}>
              {aiSuggested && state.title ? (
                <Ionicons
                  name="sparkles"
                  size={14}
                  color={Colors.purple.medium}
                />
              ) : null}
              <TextInput
                style={[styles.titleInput, { flex: 1, color: Colors.ui.text }]}
                value={state.title}
                onChangeText={actions.setTitle}
                placeholder="Series title*..."
                placeholderTextColor={Colors.ui.textMuted}
                multiline
                scrollEnabled={false}
                submitBehavior="blurAndSubmit"
                returnKeyType="done"
                autoFocus
              />
            </View>
          </View>

          <View
            style={[
              styles.descriptionCard,
              { backgroundColor: Colors.ui.card },
            ]}
          >
            <View style={styles.descriptionHeader}>
              {aiSuggested && state.description ? (
                <Ionicons
                  name="sparkles"
                  size={14}
                  color={Colors.purple.medium}
                />
              ) : null}
              <Text
                style={[
                  styles.descriptionLabel,
                  { color: Colors.ui.textSecondary },
                ]}
              >
                Description
              </Text>
            </View>
            <TextInput
              style={[styles.descriptionInput, { color: Colors.ui.text }]}
              value={state.description}
              onChangeText={actions.setDescription}
              placeholder="Add a description..."
              placeholderTextColor={Colors.ui.textMuted}
              multiline
              textAlignVertical="top"
            />
          </View>

          <AssigneeSection
            assignee={state.assignee}
            incident={false}
            onPress={() =>
              router.push("/(protected)/series/new/select-assignee")
            }
            aiSuggested={aiSuggested}
          />

          <View
            style={[styles.settingsGroup, { backgroundColor: Colors.ui.card }]}
          >
            <Pressable
              style={styles.topLevelRow}
              onPress={() =>
                router.push("/(protected)/series/new/followers" as any)
              }
            >
              <View style={styles.infoRowContent}>
                <Text style={[styles.sectionTitle, { color: Colors.ui.text }]}>
                  Followers
                </Text>
                <View style={styles.infoContent}>
                  <Text
                    style={[
                      styles.selectText,
                      { color: Colors.ui.textSecondary },
                    ]}
                  >
                    {state.followers.length > 0
                      ? `${state.followers.length} selected`
                      : "None selected"}
                  </Text>
                </View>
              </View>
              <Feather
                name="chevron-right"
                size={16}
                color={Colors.ui.textSecondary}
              />
            </Pressable>
          </View>

          <PinAttachments
            media={state.media}
            onUploadComplete={actions.addMedia}
            onUploadingChange={setIsUploading}
            onRemove={actions.removeMedia}
            skipConfirmation
            showDocumentOption
          />

          <View style={styles.sectionDivider}>
            <Feather name="repeat" size={14} color={Colors.ui.textSecondary} />
            <Text
              style={[
                styles.sectionHeaderText,
                { color: Colors.ui.textSecondary },
              ]}
            >
              Schedule
            </Text>
          </View>

          <View
            style={[styles.settingsGroup, { backgroundColor: Colors.ui.card }]}
          >
            <Pressable
              style={styles.topLevelRow}
              onPress={() => setIsFrequencySheetOpen(true)}
            >
              <View style={styles.infoRowContent}>
                <Text style={[styles.sectionTitle, { color: Colors.ui.text }]}>
                  Frequency*
                </Text>
                <View style={styles.infoContent}>
                  <Text
                    style={[
                      styles.selectText,
                      { color: Colors.ui.textSecondary },
                    ]}
                  >
                    {frequencyLabel}
                  </Text>
                </View>
              </View>
              <Feather
                name="chevron-down"
                size={16}
                color={Colors.ui.textSecondary}
              />
            </Pressable>
          </View>

          <View
            style={[styles.settingsGroup, { backgroundColor: Colors.ui.card }]}
          >
            <Pressable style={styles.topLevelRow} onPress={openDatePicker}>
              <View style={styles.infoRowContent}>
                <Text style={[styles.sectionTitle, { color: Colors.ui.text }]}>
                  First occurrence*
                </Text>
                <View style={styles.infoContent}>
                  <Text
                    style={[
                      styles.selectText,
                      {
                        color: state.recurrence.firstOccurrenceDate
                          ? Colors.ui.textSecondary
                          : Colors.ui.textMuted,
                      },
                    ]}
                  >
                    {formatRelativeDate(state.recurrence.firstOccurrenceDate)}
                  </Text>
                </View>
              </View>
              <Feather
                name="calendar"
                size={16}
                color={Colors.ui.textSecondary}
              />
            </Pressable>
          </View>

          {frequencyFlags.isHourly ? (
            <>
              <View
                style={[
                  styles.settingsGroup,
                  { backgroundColor: Colors.ui.card },
                ]}
              >
                <View style={styles.timeRow}>
                  <Text
                    style={[styles.sectionTitle, { color: Colors.ui.text }]}
                  >
                    Start time
                  </Text>
                  {Platform.OS === "ios" ? (
                    <DateTimePicker
                      value={timeToDate(
                        state.recurrence.hourlyStartTime || "09:00",
                      )}
                      mode="time"
                      display="compact"
                      onChange={(e, d) =>
                        handleInlineTimeChange("hourlyStartTime", e, d)
                      }
                      minuteInterval={30}
                    />
                  ) : (
                    <TouchableOpacity
                      style={[
                        styles.timePill,
                        { backgroundColor: Colors.ui.border },
                      ]}
                      onPress={() =>
                        setAndroidTimePickerField("hourlyStartTime")
                      }
                    >
                      <Text
                        style={[styles.timePillText, { color: Colors.ui.text }]}
                      >
                        {dayjs
                          .tz(
                            `${dayjs().format("YYYY-MM-DD")} ${state.recurrence.hourlyStartTime || "09:00"}`,
                            tz,
                          )
                          .local()
                          .format("h:mm A")}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
              <View
                style={[
                  styles.settingsGroup,
                  { backgroundColor: Colors.ui.card },
                ]}
              >
                <View style={styles.timeRow}>
                  <Text
                    style={[styles.sectionTitle, { color: Colors.ui.text }]}
                  >
                    End time
                  </Text>
                  {Platform.OS === "ios" ? (
                    <DateTimePicker
                      value={timeToDate(
                        state.recurrence.hourlyEndTime || "17:00",
                      )}
                      mode="time"
                      display="compact"
                      onChange={(e, d) =>
                        handleInlineTimeChange("hourlyEndTime", e, d)
                      }
                      minuteInterval={30}
                    />
                  ) : (
                    <TouchableOpacity
                      style={[
                        styles.timePill,
                        { backgroundColor: Colors.ui.border },
                      ]}
                      onPress={() => setAndroidTimePickerField("hourlyEndTime")}
                    >
                      <Text
                        style={[styles.timePillText, { color: Colors.ui.text }]}
                      >
                        {dayjs
                          .tz(
                            `${dayjs().format("YYYY-MM-DD")} ${state.recurrence.hourlyEndTime || "17:00"}`,
                            tz,
                          )
                          .local()
                          .format("h:mm A")}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </>
          ) : !frequencyFlags.usesDaysToComplete ? (
            <View
              style={[
                styles.settingsGroup,
                { backgroundColor: Colors.ui.card },
              ]}
            >
              <View style={styles.timeRow}>
                <Text style={[styles.sectionTitle, { color: Colors.ui.text }]}>
                  Time
                </Text>
                {Platform.OS === "ios" ? (
                  <DateTimePicker
                    value={timeToDate(state.recurrence.time)}
                    mode="time"
                    display="compact"
                    onChange={(e, d) => handleInlineTimeChange("time", e, d)}
                    minuteInterval={15}
                  />
                ) : (
                  <TouchableOpacity
                    style={[
                      styles.timePill,
                      { backgroundColor: Colors.ui.border },
                    ]}
                    onPress={() => setAndroidTimePickerField("time")}
                  >
                    <Text
                      style={[styles.timePillText, { color: Colors.ui.text }]}
                    >
                      {formatTime()}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ) : (
            <View
              style={[
                styles.settingsGroup,
                { backgroundColor: Colors.ui.card },
              ]}
            >
              <Pressable
                style={styles.topLevelRow}
                onPress={() => {
                  if (!isDaysToCompleteEditing) {
                    setIsDaysToCompleteEditing(true);
                  }
                }}
              >
                <View style={styles.infoRowContent}>
                  <Text
                    style={[styles.sectionTitle, { color: Colors.ui.text }]}
                  >
                    Days to complete
                  </Text>
                  <View style={styles.infoContent}>
                    {isDaysToCompleteEditing ? (
                      <TextInput
                        style={[
                          styles.daysInput,
                          { color: Colors.ui.textSecondary },
                        ]}
                        value={
                          state.recurrence.daysToComplete?.toString() ?? "0"
                        }
                        onChangeText={(text) => {
                          const num = parseInt(text, 10);
                          if (text === "") {
                            actions.setRecurrence({ daysToComplete: 0 });
                          } else if (!isNaN(num) && num >= 0) {
                            actions.setRecurrence({ daysToComplete: num });
                          }
                        }}
                        onBlur={() => setIsDaysToCompleteEditing(false)}
                        keyboardType="number-pad"
                        placeholder="0"
                        placeholderTextColor={Colors.ui.textMuted}
                        autoFocus
                        selectTextOnFocus
                      />
                    ) : (
                      <Text
                        style={[
                          styles.selectText,
                          { color: Colors.ui.textSecondary },
                        ]}
                      >
                        {getDaysToCompleteFriendlyText(
                          state.recurrence.daysToComplete,
                        )}
                      </Text>
                    )}
                  </View>
                </View>
                {!isDaysToCompleteEditing && (
                  <Feather
                    name="edit-2"
                    size={16}
                    color={Colors.ui.textSecondary}
                  />
                )}
              </Pressable>
            </View>
          )}

          <View
            style={[
              styles.scheduleSummary,
              { backgroundColor: Colors.iconBg.blue },
            ]}
          >
            <Feather name="info" size={16} color={Colors.blue.medium} />
            <Text
              style={[
                styles.scheduleSummaryText,
                { color: Colors.blue.medium },
              ]}
            >
              {getScheduleSummary()}
            </Text>
          </View>

          <View style={styles.sectionDivider}>
            <Feather name="sliders" size={14} color={Colors.ui.textSecondary} />
            <Text
              style={[
                styles.sectionHeaderText,
                { color: Colors.ui.textSecondary },
              ]}
            >
              Optional Details
            </Text>
          </View>

          <ToggleField
            label="Equipment"
            enabled={state.toggleVisibility.equipment}
            onToggle={(v) => {
              actions.setToggleVisibility("equipment", v);
              if (!v) actions.setEquipment(null);
            }}
          >
            {selectedEquipment ? (
              <EquipmentCard
                equipment={selectedEquipment}
                onPress={() =>
                  router.push("/(protected)/series/new/select-equipment")
                }
                onClear={() => actions.setEquipment(null)}
              />
            ) : (
              <View style={[styles.toggleContent]}>
                <Pressable
                  style={styles.selectRow}
                  onPress={() =>
                    router.push("/(protected)/series/new/select-equipment")
                  }
                >
                  <Text
                    style={[styles.placeholder, { color: Colors.ui.textMuted }]}
                  >
                    Select equipment
                  </Text>
                  <Feather
                    name="chevron-right"
                    size={16}
                    color={Colors.ui.textSecondary}
                  />
                </Pressable>
              </View>
            )}
          </ToggleField>

          <ToggleField
            label="Checklist"
            enabled={state.toggleVisibility.checklist}
            onToggle={(v) => actions.setToggleVisibility("checklist", v)}
          >
            <View style={[styles.toggleContent]}>
              {state.checklistItems.map((item, index) => (
                <ChecklistItem
                  key={item.id}
                  value={item.text}
                  index={index}
                  placeholder={`Item ${index + 1}`}
                  onChangeText={(text) =>
                    actions.updateChecklistItem(item.id, text)
                  }
                  onRemove={() => actions.removeChecklistItem(item.id)}
                />
              ))}
              <TouchableOpacity
                onPress={() => actions.addChecklistItem()}
                style={styles.addRow}
              >
                <Feather
                  name="plus"
                  size={16}
                  color={Colors.ui.textSecondary}
                />
                <Text
                  style={[styles.addRowText, { color: Colors.ui.textMuted }]}
                >
                  Add item...
                </Text>
              </TouchableOpacity>
            </View>
          </ToggleField>

          <ToggleField
            label="Group"
            enabled={state.toggleVisibility.group}
            onToggle={(v) => actions.setToggleVisibility("group", v)}
          >
            <View style={[styles.toggleContent]}>
              <Pressable
                style={styles.selectRow}
                onPress={() =>
                  router.push("/(protected)/series/new/select-group" as any)
                }
              >
                <Text
                  style={
                    state.group
                      ? [styles.selectText, { color: Colors.ui.textSecondary }]
                      : [styles.placeholder, { color: Colors.ui.textMuted }]
                  }
                >
                  {state.group ? state.group.title : "None"}
                </Text>
                <Feather
                  name="chevron-right"
                  size={16}
                  color={Colors.ui.textSecondary}
                />
              </Pressable>
            </View>
          </ToggleField>

          <ToggleField
            label="Private"
            enabled={state.toggleVisibility.private}
            onToggle={(v) => {
              actions.setToggleVisibility("private", v);
              actions.setPrivateFlag(v);
            }}
          >
            <View style={[styles.toggleContent]}>
              <Text style={[styles.hint, { color: Colors.ui.textMuted }]}>
                Only you and the assignee can see pins in this series
              </Text>
            </View>
          </ToggleField>
        </ScrollView>
      </View>

      <FloatingActionButton
        onPress={selectLocationHandler}
        disabled={!isFormValid || isUploading}
        isLoading={isSubmitting}
        backgroundColor={Colors.blue.medium}
        icon={
          <Feather
            name={hasEquipmentLocation ? "check" : "map-pin"}
            size={18}
            color="white"
          />
        }
        label={hasEquipmentLocation ? "Create Series" : "Select location"}
      />

      <AndroidDatePicker
        isOpen={isDatePickerOpen}
        tempDate={tempDate}
        onDateChange={handleDateChange}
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

      {Platform.OS === "android" && androidTimePickerField && (
        <DateTimePicker
          value={timeToDate(
            androidTimePickerField === "hourlyStartTime"
              ? state.recurrence.hourlyStartTime || "09:00"
              : androidTimePickerField === "hourlyEndTime"
                ? state.recurrence.hourlyEndTime || "17:00"
                : state.recurrence.time,
          )}
          mode="time"
          display="spinner"
          onChange={(e, d) => {
            if (e.type === "dismissed") {
              setAndroidTimePickerField(null);
              return;
            }
            handleInlineTimeChange(androidTimePickerField, e, d);
          }}
          minuteInterval={androidTimePickerField === "time" ? 15 : 30}
        />
      )}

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

      {isAnalyzing && (
        <View style={styles.aiOverlay}>
          <View
            style={[styles.aiOverlayCard, { backgroundColor: Colors.ui.card }]}
          >
            <Ionicons
              name="sparkles-sharp"
              size={28}
              color={Colors.purple.medium}
            />
            <ActivityIndicator
              size="small"
              color={Colors.purple.medium}
              style={styles.aiOverlaySpinner}
            />
            <Text style={[styles.aiOverlayTitle, { color: Colors.ui.text }]}>
              Analyzing image...
            </Text>
          </View>
        </View>
      )}

      {analysisError && (
        <View style={styles.aiOverlay}>
          <View
            style={[
              styles.aiOverlayCard,
              styles.aiErrorCard,
              { backgroundColor: Colors.ui.card },
            ]}
          >
            <TouchableOpacity
              style={styles.aiErrorClose}
              onPress={clearAnalysisError}
            >
              <Ionicons
                name="close"
                size={24}
                color={Colors.ui.textSecondary}
              />
            </TouchableOpacity>
            <Ionicons name="alert-circle" size={28} color={Colors.red.medium} />
            <Text style={[styles.aiErrorTitle, { color: Colors.ui.text }]}>
              Analysis Failed
            </Text>
            <Text
              style={[
                styles.aiErrorMessage,
                { color: Colors.ui.textSecondary },
              ]}
            >
              {analysisError}
            </Text>
          </View>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: Platform.OS === "ios" ? 20 : 0,
    paddingBottom: 100,
    gap: 12,
  },
  titleContainer: {
    marginBottom: Platform.OS === "ios" ? 8 : -8,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  titleInput: {
    fontSize: 22,
    fontWeight: "600",
  },
  descriptionCard: {
    borderRadius: 10,
    padding: 16,
    gap: 6,
  },
  descriptionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  descriptionLabel: {
    fontSize: 13,
    fontWeight: "500",
  },
  descriptionInput: {
    fontSize: 16,
  },
  sectionDivider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  sectionHeaderText: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  settingsGroup: {
    borderRadius: 10,
    paddingHorizontal: 16,
  },
  topLevelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
  },
  infoRowContent: {
    flex: 1,
    gap: 12,
  },
  infoContent: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "500",
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
  },
  timePill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  timePillText: {
    fontSize: 16,
    fontWeight: "500",
  },
  daysInput: {
    fontSize: 14,
    fontWeight: "500",
  },
  scheduleSummary: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  scheduleSummaryText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  toggleContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  selectRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  selectText: {
    fontSize: 14,
    fontWeight: "500",
  },
  placeholder: {
    fontSize: 14,
    fontWeight: "500",
  },
  addRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 8,
  },
  addRowText: {
    fontSize: 14,
  },
  hint: {
    fontSize: 13,
  },
  aiSuggestedBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 16,
    paddingHorizontal: 12,
  },
  aiSuggestedText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "500",
  },
  aiClearButton: {
    fontSize: 13,
    fontWeight: "600",
  },
  aiOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 100,
  },
  aiOverlayCard: {
    borderRadius: 16,
    paddingVertical: 32,
    paddingHorizontal: 40,
    alignItems: "center",
    gap: 4,
  },
  aiOverlaySpinner: {
    marginTop: 12,
  },
  aiOverlayTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 4,
  },
  aiErrorCard: {
    maxWidth: 280,
    paddingHorizontal: 24,
  },
  aiErrorTitle: {
    fontSize: 17,
    fontWeight: "700",
    marginTop: 8,
  },
  aiErrorMessage: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 4,
  },
  aiErrorClose: {
    position: "absolute",
    top: 10,
    right: 10,
    padding: 6,
  },
});
