import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextStyle,
  ViewStyle,
} from "react-native";
import Colors from "shared/colors";

interface FormSelectorProps {
  value?: string;
  placeholder: string;
  onPress: () => void;
  onClear?: () => void;
  iconName?: keyof typeof Feather.glyphMap;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

const FormSelector = ({
  value,
  placeholder,
  onPress,
  onClear,
  iconName = "chevron-right",
  style,
  textStyle,
}: FormSelectorProps) => {
  return (
    <Pressable style={[styles.selectorBase, style]} onPress={onPress}>
      <Text
        style={[
          styles.selectorText,
          !value && styles.placeholderText,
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
        <Feather name={iconName} size={16} color={Colors.gray.medium} />
      )}
    </Pressable>
  );
};

export default FormSelector;

const styles = StyleSheet.create({
  selectorBase: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: Colors.gray.light,
    borderRadius: 8,
    backgroundColor: Colors.white,
    padding: 12,
    gap: 8,
  },
  selectorText: {
    fontSize: 15,
    flex: 1,
    color: Colors.gray.darkest,
  },
  placeholderText: {
    color: Colors.gray.placeholderText,
  },
  clearText: {
    fontSize: 14,
    color: Colors.orange.medium,
    fontWeight: "500",
  },
});
