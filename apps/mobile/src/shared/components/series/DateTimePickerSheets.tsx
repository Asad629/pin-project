import { Feather } from "@expo/vector-icons";
import type { RecurrenceFrequency } from "@pin/contracts/pins";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import React from "react";
import {
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { PageSheetModal } from "shared/components/ui";
import { useThemeColors } from "src/hooks/useThemeColors";
import { FREQUENCY_OPTIONS } from "src/shared/recurringPins";

interface DatePickerSheetProps {
  isOpen: boolean;
  tempDate: Date;
  title?: string;
  subtitle?: string;
  onDateChange: (event: DateTimePickerEvent, date?: Date) => void;
  onCancel: () => void;
  onConfirm: () => void;
}

interface TimePickerSheetProps {
  isOpen: boolean;
  tempTime: Date;
  onTimeChange: (event: DateTimePickerEvent, date?: Date) => void;
  onCancel: () => void;
  onConfirm: () => void;
  isHourlyPicker?: boolean;
}

interface FrequencySelectorProps {
  isOpen: boolean;
  selectedFrequency: string;
  onSelectFrequency: (frequency: RecurrenceFrequency) => void;
  onClose: () => void;
}

export const DatePickerSheet = ({
  isOpen,
  tempDate,
  title,
  subtitle,
  onDateChange,
  onCancel,
  onConfirm,
}: DatePickerSheetProps) => {
  const ThemeColors = useThemeColors();
  if (Platform.OS !== "ios") return null;

  return (
    <PageSheetModal
      visible={isOpen}
      onClose={onCancel}
      onConfirm={onConfirm}
      title={title || ""}
    >
      <View style={styles.datePickerContent}>
        {subtitle && (
          <Text
            style={[
              styles.datePickerSubtitle,
              { color: ThemeColors.ui.textMuted },
            ]}
          >
            {subtitle}
          </Text>
        )}
        <View style={styles.datePickerContainer}>
          {isOpen && (
            <DateTimePicker
              value={tempDate}
              mode="date"
              display="inline"
              onChange={onDateChange}
              minimumDate={new Date()}
            />
          )}
        </View>
      </View>
    </PageSheetModal>
  );
};

export const TimePickerSheet = ({
  isOpen,
  tempTime,
  onTimeChange,
  onCancel,
  onConfirm,
  isHourlyPicker = false,
}: TimePickerSheetProps) => {
  const ThemeColors = useThemeColors();
  if (Platform.OS !== "ios") return null;

  return (
    <PageSheetModal
      visible={isOpen}
      onClose={onCancel}
      onConfirm={onConfirm}
      title="Select Time"
    >
      <View style={styles.timePickerContent}>
        <Text
          style={[
            styles.timePickerSubtitle,
            { color: ThemeColors.ui.textMuted },
          ]}
        >
          {isHourlyPicker
            ? "Select an hour for the schedule window"
            : "What time should this pin be created?"}
        </Text>
        <View style={styles.timePickerContainer}>
          {isOpen && (
            <DateTimePicker
              value={tempTime}
              mode="time"
              display="spinner"
              onChange={onTimeChange}
              minuteInterval={isHourlyPicker ? 30 : 15}
            />
          )}
        </View>
      </View>
    </PageSheetModal>
  );
};

export const FrequencySelectorSheet = ({
  isOpen,
  selectedFrequency,
  onSelectFrequency,
  onClose,
}: FrequencySelectorProps) => {
  const ThemeColors = useThemeColors();
  if (Platform.OS !== "ios") return null;

  return (
    <PageSheetModal
      visible={isOpen}
      onClose={onClose}
      title="Select Frequency"
      showConfirmButton={false}
    >
      <View style={styles.frequencyContent}>
        {FREQUENCY_OPTIONS.map((option) => {
          const isSelected = selectedFrequency === option.value;
          return (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.frequencyOption,
                isSelected && {
                  backgroundColor: ThemeColors.blue.lightest,
                  borderWidth: 1,
                  borderColor: ThemeColors.blue.medium,
                },
              ]}
              onPress={() => onSelectFrequency(option.value)}
            >
              <Text
                style={[
                  styles.frequencyOptionText,
                  { color: ThemeColors.ui.text },
                  isSelected && {
                    fontWeight: "600",
                    color: ThemeColors.blue.medium,
                  },
                ]}
              >
                {option.label}
              </Text>
              {isSelected && (
                <Feather
                  name="check"
                  size={20}
                  color={ThemeColors.blue.medium}
                />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </PageSheetModal>
  );
};

export const FrequencySelectorModal = ({
  isOpen,
  selectedFrequency,
  onSelectFrequency,
  onClose,
}: FrequencySelectorProps) => {
  const ThemeColors = useThemeColors();
  if (Platform.OS !== "android" || !isOpen) return null;

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View
          style={[
            styles.modalContent,
            { backgroundColor: ThemeColors.ui.card },
          ]}
        >
          <Text style={[styles.modalTitle, { color: ThemeColors.ui.text }]}>
            Select Frequency
          </Text>
          {FREQUENCY_OPTIONS.map((option) => {
            const isSelected = selectedFrequency === option.value;
            return (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.frequencyOption,
                  isSelected && {
                    backgroundColor: ThemeColors.blue.lightest,
                    borderWidth: 1,
                    borderColor: ThemeColors.blue.medium,
                  },
                ]}
                onPress={() => onSelectFrequency(option.value)}
              >
                <Text
                  style={[
                    styles.frequencyOptionText,
                    { color: ThemeColors.ui.text },
                    isSelected && {
                      fontWeight: "600",
                      color: ThemeColors.blue.medium,
                    },
                  ]}
                >
                  {option.label}
                </Text>
                {isSelected && (
                  <Feather
                    name="check"
                    size={20}
                    color={ThemeColors.blue.medium}
                  />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

export const AndroidDatePicker = ({
  isOpen,
  tempDate,
  onDateChange,
}: {
  isOpen: boolean;
  tempDate: Date;
  onDateChange: (event: DateTimePickerEvent, date?: Date) => void;
}) => {
  if (Platform.OS !== "android" || !isOpen) return null;

  return (
    <DateTimePicker
      value={tempDate}
      mode="date"
      display="default"
      onChange={onDateChange}
      minimumDate={new Date()}
    />
  );
};

export const AndroidTimePicker = ({
  isOpen,
  tempTime,
  onTimeChange,
  isHourlyPicker = false,
}: {
  isOpen: boolean;
  tempTime: Date;
  onTimeChange: (event: DateTimePickerEvent, date?: Date) => void;
  isHourlyPicker?: boolean;
}) => {
  if (Platform.OS !== "android" || !isOpen) return null;

  return (
    <DateTimePicker
      value={tempTime}
      mode="time"
      display="default"
      onChange={onTimeChange}
      minuteInterval={isHourlyPicker ? 30 : 15}
    />
  );
};

const styles = StyleSheet.create({
  datePickerContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  datePickerSubtitle: {
    fontSize: 15,
    textAlign: "center",
    marginBottom: 8,
  },
  datePickerContainer: {
    alignItems: "center",
  },
  timePickerContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  timePickerSubtitle: {
    fontSize: 15,
    textAlign: "center",
    marginBottom: 8,
  },
  timePickerContainer: {
    alignItems: "center",
  },
  frequencyContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  frequencyOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  frequencyOptionText: {
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    borderRadius: 16,
    padding: 20,
    width: "80%",
    maxWidth: 320,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
    textAlign: "center",
  },
});
