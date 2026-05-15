import { Feather } from "@expo/vector-icons";
import dayjs from "dayjs";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface TimeFieldProps {
  label?: string;
  value: Date;
  error?: string | null;
  disabled?: boolean;
  onPress: () => void;
}

const TimeField = ({
  label = "Time",
  value,
  error,
  disabled = false,
  onPress,
}: TimeFieldProps) => {
  const Colors = useThemeColors();

  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: Colors.ui.textSecondary }]}>
        {label}
      </Text>
      <TouchableOpacity
        disabled={disabled}
        style={[
          styles.selectBox,
          { borderColor: Colors.ui.border, backgroundColor: Colors.ui.card },
          error && {
            borderColor: Colors.red.medium,
            backgroundColor: Colors.red.lightest,
          },
        ]}
        onPress={onPress}
      >
        <Text
          style={[
            styles.text,
            { color: Colors.ui.textSecondary },
            error && { color: Colors.red.medium },
          ]}
        >
          {dayjs(value).format("hh:mm A")}
        </Text>
        <Feather
          name={disabled ? "lock" : "clock"}
          size={16}
          color={error ? Colors.red.medium : Colors.ui.textSecondary}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  field: {
    gap: 8,
  },
  label: {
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
  text: {
    fontSize: 14,
    fontWeight: "500",
  },
});

export default TimeField;
