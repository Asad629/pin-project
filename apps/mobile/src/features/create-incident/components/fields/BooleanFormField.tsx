import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Checkbox from "shared/components/ui/Checkbox";
import { useThemeColors } from "src/hooks/useThemeColors";

interface BooleanFormFieldProps {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
  required: boolean;
  error?: string;
}

export default function BooleanFormField({
  label,
  value,
  onChange,
  required,
  error,
}: BooleanFormFieldProps) {
  const Colors = useThemeColors();

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.checkboxRow}
        onPress={() => onChange(!value)}
        activeOpacity={0.7}
      >
        <Checkbox checked={value} size={24} checkedColor={Colors.red.medium} />
        <Text style={[styles.label, { color: Colors.ui.text }]}>
          {label}
          {required && (
            <Text
              style={[styles.requiredAsterisk, { color: Colors.red.medium }]}
            >
              {" "}
              *
            </Text>
          )}
        </Text>
      </TouchableOpacity>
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
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  label: {
    fontSize: 16,
    flex: 1,
  },
  requiredAsterisk: {
    fontSize: 16,
    fontWeight: "700",
  },
  error: {
    fontSize: 12,
    marginTop: 4,
  },
});
