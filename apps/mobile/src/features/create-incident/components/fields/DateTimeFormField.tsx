import DateTimePicker from "@react-native-community/datetimepicker";
import dayjs from "dayjs";
import React, { useState } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface DateTimeFormFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required: boolean;
  error?: string;
  showTime?: boolean;
}

export default function DateTimeFormField({
  label,
  value,
  onChange,
  required,
  error,
  showTime = true,
}: DateTimeFormFieldProps) {
  const Colors = useThemeColors();
  const [showPicker, setShowPicker] = useState(false);
  const [mode, setMode] = useState<"date" | "time">("date");
  const [tempDate, setTempDate] = useState<Date>(new Date());

  const parsedDate = value ? dayjs(value).toDate() : new Date();

  const handleDateChange = (_event: any, selectedDate?: Date) => {
    if (Platform.OS === "android") {
      setShowPicker(false);
      if (selectedDate) {
        onChange(dayjs(selectedDate).toISOString());
      }
    } else {
      if (selectedDate) {
        setTempDate(selectedDate);
      }
    }
  };

  const handleIOSConfirm = () => {
    if (showTime && mode === "date") {
      setMode("time");
    } else {
      onChange(dayjs(tempDate).toISOString());
      setShowPicker(false);
      setMode("date");
    }
  };

  const formatDisplayValue = () => {
    if (!value) return showTime ? "Select date and time" : "Select date";
    return showTime
      ? dayjs(value).format("MMM D, YYYY h:mm A")
      : dayjs(value).format("MMM D, YYYY");
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: Colors.ui.text }]}>
        {label}
        {required && <Text style={{ color: Colors.red.medium }}> *</Text>}
      </Text>

      <TouchableOpacity
        style={[
          styles.input,
          { borderColor: Colors.ui.border, backgroundColor: Colors.ui.card },
          error && { borderColor: Colors.red.medium },
        ]}
        onPress={() => {
          setMode("date");
          setTempDate(parsedDate);
          setShowPicker(true);
        }}
      >
        <Text
          style={[
            styles.inputText,
            { color: Colors.ui.text },
            !value && { color: Colors.ui.textMuted },
          ]}
        >
          {formatDisplayValue()}
        </Text>
      </TouchableOpacity>

      {showPicker && (
        <DateTimePicker
          value={tempDate}
          mode={showTime ? mode : "date"}
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={handleDateChange}
          themeVariant="light"
        />
      )}

      {Platform.OS === "ios" && showPicker && (
        <View style={styles.pickerButtons}>
          <TouchableOpacity
            style={[
              styles.pickerButton,
              { backgroundColor: Colors.blue.medium },
            ]}
            onPress={handleIOSConfirm}
          >
            <Text style={styles.pickerButtonText}>
              {showTime && mode === "date" ? "Next (Time)" : "Done"}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {error && (
        <Text style={[styles.error, { color: Colors.red.medium }]}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    marginBottom: 8,
    fontWeight: "500",
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 16,
  },
  inputText: {
    fontSize: 16,
  },
  pickerButtons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 8,
  },
  pickerButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  pickerButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  error: {
    fontSize: 12,
    marginTop: 4,
  },
});
