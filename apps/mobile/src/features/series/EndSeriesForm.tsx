import { Feather, MaterialIcons } from "@expo/vector-icons";
import type { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import dayjs from "dayjs";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  InputAccessoryView,
  Keyboard,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { endSeriesById } from "services/series";
import { ConfirmationAlert } from "shared/components/alerts/ConfirmationAlert";
import { BottomButtonBar, SelectionOptionCard } from "shared/components/ui";
import { toast } from "sonner-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import {
  AndroidDatePicker,
  DatePickerSheet,
} from "src/shared/components/series";
import { formatRelativeDate } from "src/shared/recurringPins";

type EndType = "immediately" | "specific_date" | "occurrences";

interface EndSeriesFormProps {
  recurrenceId: string;
  isAlreadyEnded: boolean;
  onEnded: () => void;
  onCancel: () => void;
}

export default function EndSeriesForm({
  recurrenceId,
  isAlreadyEnded,
  onEnded,
  onCancel,
}: EndSeriesFormProps) {
  const Colors = useThemeColors();
  const scrollViewRef = useRef<ScrollView>(null);

  const [selectedEndType, setSelectedEndType] =
    useState<EndType>("immediately");
  const [endDate, setEndDate] = useState(dayjs().startOf("day").toISOString());
  const [occurrencesCount, setOccurrencesCount] = useState("1");
  const [isDatePickerVisible, setIsDatePickerVisible] = useState(false);
  const [tempDatePickerValue, setTempDatePickerValue] = useState(new Date());
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    mixpanel.track("Recurring Pin Action", {
      action: "End Series Screen Opened",
    });
  }, []);

  const warningText = useMemo(
    () =>
      ({
        immediately:
          "Active instances will remain open until completed. The series will end immediately and no new instances will be created.",
        specific_date: `Active instances will remain open until completed. No new instances will be created after ${formatRelativeDate(endDate)}.`,
        occurrences:
          "No new instances will be created after the specified number of occurrences.",
      })[selectedEndType],
    [endDate, selectedEndType],
  );

  const handleConfirmEndSeries = () => {
    const selectedOptionCopy = {
      immediately: {
        label: "End Immediately",
        message:
          "The series will stop immediately. No new pins will be created.",
      },
      specific_date: {
        label: "End After Date",
        message: `The series will end after ${formatRelativeDate(endDate)}. No new pins will be created after this date.`,
      },
      occurrences: {
        label: "End After Occurrences",
        message: `The series will end after ${occurrencesCount || "0"} more occurrence${occurrencesCount === "1" ? "" : "s"}. No new pins will be created after that.`,
      },
    }[selectedEndType];

    ConfirmationAlert.show({
      title: "End Series?",
      message: selectedOptionCopy.message,
      confirmText: "End Series",
      cancelText: "Cancel",
      destructive: true,
      onConfirm: async () => {
        setIsSubmitting(true);
        try {
          const apiEndDate =
            selectedEndType === "specific_date"
              ? dayjs(endDate).toISOString()
              : undefined;
          const apiOccurrencesCount =
            selectedEndType === "occurrences"
              ? parseInt(occurrencesCount || "0", 10)
              : undefined;

          await endSeriesById(
            recurrenceId,
            selectedEndType,
            apiEndDate,
            apiOccurrencesCount,
          );

          mixpanel.track("Recurring Pin Action", {
            action: "End Series",
            endType: selectedOptionCopy.label,
          });

          toast.success("Series ended successfully");
          onEnded();
        } catch {
          toast.error("Failed to end series. Please try again.");
        } finally {
          setIsSubmitting(false);
        }
      },
      onCancel: () => {},
    });
  };

  const handleDateChange = (_event: DateTimePickerEvent, date?: Date) => {
    if (date) setTempDatePickerValue(date);
  };

  const handleDateConfirm = () => {
    setEndDate(dayjs(tempDatePickerValue).startOf("day").toISOString());
    setIsDatePickerVisible(false);
    mixpanel.track("Recurring Pin Action", {
      action: "End Series Date Changed",
    });
  };

  if (isAlreadyEnded) {
    return (
      <View
        style={[styles.container, { backgroundColor: Colors.ui.background }]}
      >
        <View style={styles.alreadyEndedContainer}>
          <Text
            style={[
              styles.alreadyEndedText,
              { color: Colors.ui.textSecondary },
            ]}
          >
            This series has already been ended
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: Colors.ui.background }]}>
      <ScrollView
        ref={scrollViewRef}
        style={[
          styles.contentContainer,
          { backgroundColor: Colors.ui.background },
        ]}
        contentContainerStyle={styles.scrollContent}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        onScrollBeginDrag={() => Keyboard.dismiss()}
      >
        <View style={styles.headerContent}>
          <View
            style={[
              styles.introBox,
              {
                backgroundColor: Colors.orange.lightest,
                borderColor: Colors.ui.border,
              },
            ]}
          >
            <MaterialIcons
              name="warning-amber"
              size={18}
              color={Colors.orange.medium}
            />
            <Text style={[styles.introText, { color: Colors.ui.text }]}>
              Existing pins are not affected. Only future instance creation will
              stop.
            </Text>
          </View>

          <View style={styles.sectionHeader}>
            <Text
              style={[
                styles.sectionEyebrow,
                { color: Colors.ui.textSecondary },
              ]}
            >
              END SERIES
            </Text>
            <Text style={[styles.endSeriesQuestion, { color: Colors.ui.text }]}>
              When should this series end?
            </Text>
          </View>

          <View style={styles.optionsList}>
            <SelectionOptionCard
              title="End immediately"
              description="Stop creating new instances right away"
              selected={selectedEndType === "immediately"}
              onPress={() => setSelectedEndType("immediately")}
              selectedColor={Colors.red.medium}
              selectedBackgroundColor={Colors.red.lightest}
            />

            <SelectionOptionCard
              title="End after specific date"
              description="Continue until a chosen date"
              selected={selectedEndType === "specific_date"}
              onPress={() => setSelectedEndType("specific_date")}
              selectedColor={Colors.red.medium}
              selectedBackgroundColor={Colors.red.lightest}
            >
              {selectedEndType === "specific_date" && (
                <View style={styles.fieldGroup}>
                  <Text
                    style={[
                      styles.fieldLabel,
                      { color: Colors.ui.textSecondary },
                    ]}
                  >
                    End date
                  </Text>
                  <TouchableOpacity
                    style={[
                      styles.dateInput,
                      {
                        backgroundColor: Colors.ui.card,
                        borderColor: Colors.ui.border,
                      },
                    ]}
                    onPress={() => {
                      setTempDatePickerValue(new Date(endDate));
                      setIsDatePickerVisible(true);
                    }}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[styles.dateInputText, { color: Colors.ui.text }]}
                    >
                      {formatRelativeDate(endDate)}
                    </Text>
                    <Feather
                      name="calendar"
                      size={16}
                      color={Colors.ui.textSecondary}
                    />
                  </TouchableOpacity>
                </View>
              )}
            </SelectionOptionCard>

            <SelectionOptionCard
              title="End after number of occurrences"
              description="Continue for a specific number of remaining instances"
              selected={selectedEndType === "occurrences"}
              onPress={() => setSelectedEndType("occurrences")}
              selectedColor={Colors.red.medium}
              selectedBackgroundColor={Colors.red.lightest}
            >
              {selectedEndType === "occurrences" && (
                <View style={styles.fieldGroup}>
                  <Text
                    style={[
                      styles.fieldLabel,
                      { color: Colors.ui.textSecondary },
                    ]}
                  >
                    Number of remaining occurrences
                  </Text>
                  <TextInput
                    style={[
                      styles.occurrencesInput,
                      {
                        backgroundColor: Colors.ui.card,
                        borderColor: Colors.ui.border,
                        color: Colors.ui.text,
                      },
                    ]}
                    placeholder="e.g. 10"
                    placeholderTextColor={Colors.ui.textSecondary}
                    value={occurrencesCount}
                    onChangeText={setOccurrencesCount}
                    onFocus={() => {
                      if (occurrencesCount === "1") setOccurrencesCount("");
                    }}
                    keyboardType="number-pad"
                    inputAccessoryViewID="numberInputAccessory"
                  />
                </View>
              )}
            </SelectionOptionCard>
          </View>

          <View
            style={[
              styles.warningBox,
              {
                backgroundColor: Colors.ui.card,
                borderColor: Colors.ui.border,
              },
            ]}
          >
            <MaterialIcons
              name="info-outline"
              size={16}
              color={Colors.red.medium}
            />
            <Text style={[styles.warningText, { color: Colors.red.medium }]}>
              {warningText}
            </Text>
          </View>
        </View>
      </ScrollView>

      <BottomButtonBar
        onCancel={onCancel}
        onConfirm={handleConfirmEndSeries}
        confirmText="End Series"
        confirmDisabled={
          selectedEndType === "occurrences" &&
          (!occurrencesCount || occurrencesCount === "0")
        }
        isLoading={isSubmitting}
        variant="destructive"
      />

      {Platform.OS === "ios" && (
        <InputAccessoryView nativeID="numberInputAccessory">
          <View />
        </InputAccessoryView>
      )}

      <AndroidDatePicker
        isOpen={isDatePickerVisible}
        tempDate={tempDatePickerValue}
        onDateChange={(event, date) => {
          if (event.type === "dismissed") {
            setIsDatePickerVisible(false);
            return;
          }
          if (date && event.type === "set") {
            setEndDate(dayjs(date).startOf("day").toISOString());
            setIsDatePickerVisible(false);
          }
        }}
      />

      <DatePickerSheet
        isOpen={isDatePickerVisible}
        tempDate={tempDatePickerValue}
        title="Select End Date"
        subtitle="When should this series end?"
        onDateChange={handleDateChange}
        onCancel={() => setIsDatePickerVisible(false)}
        onConfirm={handleDateConfirm}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
    gap: 20,
  },
  alreadyEndedContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  alreadyEndedText: {
    fontSize: 16,
  },
  headerContent: {
    gap: 16,
  },
  introBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  introText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  sectionHeader: {
    gap: 4,
  },
  sectionEyebrow: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.6,
  },
  endSeriesQuestion: {
    fontSize: 20,
    fontWeight: "600",
    lineHeight: 26,
  },
  optionsList: {
    gap: 12,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  dateInput: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  dateInputText: {
    fontSize: 14,
  },
  occurrencesInput: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
  },
  warningBox: {
    flexDirection: "row",
    gap: 8,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "400",
    lineHeight: 18,
  },
});
