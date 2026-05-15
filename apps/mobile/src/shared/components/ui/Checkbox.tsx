import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface CheckboxProps {
  checked: boolean;
  size?: number;
  checkedColor?: string;
  uncheckedBorderColor?: string;
  checkColor?: string;
  checkSize?: number;
  style?: ViewStyle;
  checkboxStyle?: ViewStyle;
}

export default function Checkbox({
  checked = false,
  size = 20,
  checkedColor,
  uncheckedBorderColor,
  checkColor = "white",
  checkSize = 12,
  style,
  checkboxStyle,
}: CheckboxProps) {
  const Colors = useThemeColors();
  const resolvedCheckedColor = checkedColor ?? Colors.blue.medium;
  const resolvedUncheckedBorder = uncheckedBorderColor ?? Colors.ui.border;

  const dynamicCheckboxStyle = [
    styles.checkbox,
    {
      width: size,
      height: size,
      borderRadius: size,
      borderColor: checked ? resolvedCheckedColor : resolvedUncheckedBorder,
      backgroundColor: checked ? resolvedCheckedColor : "transparent",
    },
    checkboxStyle,
  ];

  return (
    <View style={style}>
      <View style={dynamicCheckboxStyle}>
        {checked && (
          <Feather name="check" size={checkSize} color={checkColor} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  checkbox: {
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
  },
});
