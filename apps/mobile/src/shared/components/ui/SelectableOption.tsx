import React from "react";
import { StyleSheet, Text, TouchableOpacity, ViewStyle } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import Checkbox from "./Checkbox";

interface SelectableOptionProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
  style?: ViewStyle;
  checkedColor?: string;
}

export default function SelectableOption({
  label,
  selected,
  onPress,
  disabled = false,
  style,
  checkedColor,
}: SelectableOptionProps) {
  const Colors = useThemeColors();

  return (
    <TouchableOpacity
      style={[styles.container, disabled && styles.containerDisabled, style]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <Checkbox
        checked={selected}
        size={22}
        checkedColor={checkedColor || Colors.blue.medium}
        uncheckedBorderColor={Colors.ui.border}
        checkColor="#FFFFFF"
        checkSize={14}
      />
      <Text
        style={[
          styles.label,
          { color: Colors.ui.text },
          disabled && { color: Colors.ui.textSecondary },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
  },
  containerDisabled: {
    opacity: 0.5,
  },
  label: {
    fontSize: 15,
    fontWeight: "500",
    flex: 1,
  },
});
