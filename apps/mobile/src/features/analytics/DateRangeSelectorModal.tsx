import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Switch } from "react-native-paper";
import PageSheetModal from "shared/components/ui/PageSheetModal";
import { DATE_RANGE_OPTIONS, DateRange, DateRangeOption } from "shared/types";
import { useThemeColors } from "src/hooks/useThemeColors";
import { DateWheelModal } from "../../shared/components/calendar";

interface DateRangeSelectorModalProps {
  visible: boolean;
  onClose: () => void;
  onApply: (dateRange: DateRange) => void;
  currentSelection: DateRange;
}

const DateRangeSelectorModal = ({
  visible,
  onClose,
  onApply,
  currentSelection,
}: DateRangeSelectorModalProps) => {
  const Colors = useThemeColors();
  const [isCustomMode, setIsCustomMode] = useState(
    currentSelection.option === "custom",
  );
  const [selectedOption, setSelectedOption] = useState<DateRangeOption>(
    currentSelection.option,
  );
  const [startDate, setStartDate] = useState<Date | undefined>(
    currentSelection.startDate,
  );
  const [endDate, setEndDate] = useState<Date | undefined>(
    currentSelection.endDate,
  );
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  useEffect(() => {
    if (visible) {
      setIsCustomMode(currentSelection.option === "custom");
      setSelectedOption(currentSelection.option);
      setStartDate(currentSelection.startDate);
      setEndDate(currentSelection.endDate);
    }
  }, [visible, currentSelection]);

  const formatDateDisplay = (date?: Date) => {
    if (!date) return "";
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const today = new Date();

  const canApply = () => {
    if (isCustomMode) {
      return (
        startDate &&
        endDate &&
        (startDate !== currentSelection.startDate ||
          endDate !== currentSelection.endDate)
      );
    }
    return selectedOption !== currentSelection.option;
  };

  const handleApply = () => {
    onApply({
      option: isCustomMode ? "custom" : selectedOption,
      startDate: isCustomMode ? startDate : undefined,
      endDate: isCustomMode ? endDate : undefined,
    });
    onClose();
  };

  return (
    <PageSheetModal
      visible={visible}
      onClose={onClose}
      onConfirm={handleApply}
      title="Dates"
      confirmDisabled={!canApply()}
    >
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.switchContainer}>
          <Text style={[styles.switchLabel, { color: Colors.ui.text }]}>
            Custom Range
          </Text>
          <Switch
            color={Colors.blue.medium}
            thumbColor={Colors.ui.card}
            value={isCustomMode}
            onValueChange={(value) => {
              setIsCustomMode(value);
              if (!value && selectedOption === "custom") {
                setSelectedOption("last7days");
              }
            }}
          />
        </View>

        {!isCustomMode ? (
          <View style={styles.optionsContainer}>
            {DATE_RANGE_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option.key}
                style={[
                  styles.optionRow,
                  { backgroundColor: Colors.ui.card },
                  selectedOption === option.key && {
                    backgroundColor: Colors.blue.light,
                    borderWidth: 1,
                    borderColor: Colors.blue.medium,
                  },
                ]}
                onPress={() => setSelectedOption(option.key)}
              >
                <Text
                  style={[
                    styles.optionText,
                    { color: Colors.ui.textMuted },
                    selectedOption === option.key && {
                      color: Colors.blue.medium,
                    },
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.customContainer}>
            <View style={styles.dateRow}>
              <View style={styles.dateField}>
                <Text
                  style={[styles.dateLabel, { color: Colors.ui.textMuted }]}
                >
                  Start
                </Text>
                <TouchableOpacity
                  style={[
                    styles.dateInput,
                    {
                      backgroundColor: Colors.ui.card,
                      borderColor: Colors.ui.border,
                    },
                  ]}
                  onPress={() => setShowStartPicker(true)}
                >
                  <Text
                    style={[
                      styles.dateInputText,
                      { color: Colors.ui.textMuted },
                      !startDate && { color: Colors.ui.textSecondary },
                    ]}
                  >
                    {startDate ? formatDateDisplay(startDate) : "mm/dd/yy"}
                  </Text>
                  <Ionicons
                    name="chevron-down"
                    size={16}
                    color={Colors.ui.textSecondary}
                  />
                </TouchableOpacity>
              </View>

              <View style={styles.dateField}>
                <Text
                  style={[styles.dateLabel, { color: Colors.ui.textMuted }]}
                >
                  End
                </Text>
                <TouchableOpacity
                  style={[
                    styles.dateInput,
                    {
                      backgroundColor: Colors.ui.card,
                      borderColor: Colors.ui.border,
                    },
                  ]}
                  onPress={() => setShowEndPicker(true)}
                >
                  <Text
                    style={[
                      styles.dateInputText,
                      { color: Colors.ui.textMuted },
                      !endDate && { color: Colors.ui.textSecondary },
                    ]}
                  >
                    {endDate ? formatDateDisplay(endDate) : "mm/dd/yy"}
                  </Text>
                  <Ionicons
                    name="chevron-down"
                    size={16}
                    color={Colors.ui.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <DateWheelModal
              visible={showStartPicker || showEndPicker}
              value={showStartPicker ? startDate || today : endDate || today}
              maximumDate={today}
              minimumDate={showEndPicker ? startDate : undefined}
              onCancel={() => {
                setShowStartPicker(false);
                setShowEndPicker(false);
              }}
              onConfirm={(selectedDate: Date) => {
                if (showStartPicker) {
                  const startOfDay = new Date(
                    selectedDate.getFullYear(),
                    selectedDate.getMonth(),
                    selectedDate.getDate(),
                    0,
                    0,
                    0,
                    0,
                  );
                  setStartDate(startOfDay);
                } else {
                  const endOfDay = new Date(
                    selectedDate.getFullYear(),
                    selectedDate.getMonth(),
                    selectedDate.getDate(),
                    23,
                    59,
                    59,
                    999,
                  );
                  setEndDate(endOfDay);
                }
                setShowStartPicker(false);
                setShowEndPicker(false);
              }}
            />
          </View>
        )}
      </ScrollView>
    </PageSheetModal>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  switchContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  switchLabel: {
    fontSize: 17,
    fontWeight: "600",
  },
  optionsContainer: {
    paddingHorizontal: 20,
    gap: 12,
  },
  optionRow: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  optionText: {
    fontSize: 16,
    fontWeight: "500",
  },
  customContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  dateRow: {
    flexDirection: "row",
    gap: 12,
  },
  dateField: {
    flex: 1,
    gap: 8,
  },
  dateLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  dateInput: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
  },
  dateInputText: {
    fontSize: 16,
    fontWeight: "500",
  },
});

export default DateRangeSelectorModal;
