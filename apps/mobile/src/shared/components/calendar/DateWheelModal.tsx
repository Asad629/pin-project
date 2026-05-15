import DateTimePicker from "@react-native-community/datetimepicker";
import React from "react";
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useIsDarkMode, useThemeColors } from "src/hooks/useThemeColors";

interface DateWheelModalProps {
  visible: boolean;
  value: Date;
  maximumDate?: Date;
  minimumDate?: Date;
  onCancel: () => void;
  onConfirm: (selectedDate: Date) => void;
  title?: string;
  confirmButtonColor?: string;
}

export const DateWheelModal = ({
  visible,
  value,
  maximumDate,
  minimumDate,
  onCancel,
  onConfirm,
  confirmButtonColor,
}: DateWheelModalProps) => {
  const Colors = useThemeColors();
  const isDark = useIsDarkMode();
  const [selectedDate, setSelectedDate] = React.useState(value);

  const handleDateChange = (event: any, date?: Date) => {
    if (date) {
      setSelectedDate(date);
    }
  };
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={[styles.modal, { backgroundColor: Colors.ui.card }]}>
          <Text style={[styles.title, { color: Colors.ui.text }]}>
            Select Date
          </Text>

          <DateTimePicker
            value={selectedDate}
            mode="date"
            display="spinner"
            onChange={handleDateChange}
            maximumDate={maximumDate}
            minimumDate={minimumDate}
            themeVariant={isDark ? "dark" : "light"}
          />

          <View style={[styles.actions, { borderTopColor: Colors.ui.border }]}>
            <TouchableOpacity
              style={[
                styles.cancelButton,
                { borderRightColor: Colors.ui.border },
              ]}
              onPress={onCancel}
              testID="date-picker-cancel"
            >
              <Text
                style={[styles.cancelText, { color: Colors.ui.textSecondary }]}
              >
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.confirmButton}
              onPress={() => onConfirm(selectedDate)}
            >
              <Text
                style={[
                  styles.confirmText,
                  { color: confirmButtonColor ?? Colors.blue.medium },
                ]}
              >
                OK
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    borderRadius: 10,
    width: 320,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
    paddingTop: 24,
    paddingBottom: 16,
  },
  actions: {
    flexDirection: "row",
    borderTopWidth: 0.5,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    borderRightWidth: 0.5,
  },
  confirmButton: {
    flex: 1,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: {
    fontSize: 17,
    fontWeight: "400",
  },
  confirmText: {
    fontSize: 17,
    fontWeight: "600",
  },
});

export default DateWheelModal;
