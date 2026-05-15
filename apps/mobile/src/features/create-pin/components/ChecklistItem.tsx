import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, TextInput, TouchableOpacity, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface ChecklistItemProps {
  value: string;
  index: number;
  placeholder: string;
  onChangeText: (text: string) => void;
  onRemove: () => void;
}

const ChecklistItem = ({
  value,
  placeholder,
  onChangeText,
  onRemove,
}: ChecklistItemProps) => {
  const Colors = useThemeColors();

  return (
    <View style={[styles.checklistItem, { backgroundColor: Colors.ui.card }]}>
      <TextInput
        style={[styles.checklistInput, { color: Colors.ui.text }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.ui.textMuted}
      />
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Remove checklist item"
        onPress={onRemove}
        style={styles.checklistRemoveButton}
      >
        <Feather name="trash-2" size={18} color={Colors.ui.textSecondary} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  checklistItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 12,
  },
  checklistInput: {
    paddingTop: 0,
    flex: 1,
    fontSize: 14,
  },
  checklistRemoveButton: {
    padding: 4,
  },
});

export default ChecklistItem;
