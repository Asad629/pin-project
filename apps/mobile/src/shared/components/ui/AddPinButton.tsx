import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface AddPinButtonProps {
  onPress: () => void;
  disabled?: boolean;
}

const AddPinButton = ({ onPress, disabled }: AddPinButtonProps) => {
  const Colors = useThemeColors();

  return (
    <TouchableOpacity
      style={[
        styles.container,
        { backgroundColor: Colors.blue.light, borderColor: Colors.ui.border },
      ]}
      disabled={disabled}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.content}>
        <Ionicons name="add" size={16} color={Colors.blue.medium} />
        <Text style={[styles.text, { color: Colors.blue.medium }]}>Pin</Text>
      </View>
    </TouchableOpacity>
  );
};

export default AddPinButton;

const styles = StyleSheet.create({
  container: {
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  text: {
    fontSize: 13,
    fontWeight: "500",
  },
});
