import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextStyle,
  ViewStyle,
} from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface FormSelectorProps {
  value?: string;
  placeholder: string;
  onPress: () => void;
  onClear?: () => void;
  iconName?: keyof typeof Feather.glyphMap;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const FormSelector = ({
  value,
  placeholder,
  onPress,
  onClear,
  iconName = "chevron-right",
  style,
  textStyle,
}: FormSelectorProps) => {
  const Colors = useThemeColors();
  return (
    <Pressable
      style={[
        styles.selectorBase,
        { borderColor: Colors.ui.border, backgroundColor: Colors.ui.card },
        style,
      ]}
      onPress={onPress}
    >
      <Text
        style={[
          styles.selectorText,
          { color: Colors.ui.text },
          !value && { color: Colors.ui.textMuted },
          textStyle,
        ]}
      >
        {value || placeholder}
      </Text>
      {value && onClear ? (
        <Pressable onPress={onClear}>
          <Feather name="x" size={16} color={Colors.orange.medium} />
        </Pressable>
      ) : (
        <Feather name={iconName} size={16} color={Colors.ui.textSecondary} />
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  selectorBase: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    gap: 8,
  },
  selectorText: {
    fontSize: 15,
    flex: 1,
  },
  clearText: {
    fontSize: 14,
    fontWeight: "500",
  },
});
