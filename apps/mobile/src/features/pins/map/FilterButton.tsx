import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import BaseButton from "shared/components/map/BaseButton";
import { useThemeColors } from "src/hooks/useThemeColors";

interface FilterButtonProps {
  onPress: () => void;
  count?: number;
  disabled?: boolean;
}

const FilterButton = ({
  onPress,
  count = 0,
  disabled = false,
}: FilterButtonProps) => {
  const Colors = useThemeColors();
  return (
    <BaseButton onPress={onPress} disabled={disabled}>
      <Ionicons
        name="menu-outline"
        size={28}
        color={disabled ? Colors.ui.textMuted : Colors.ui.textSecondary}
      />
      {count > 0 && (
        <View style={[styles.badge, { backgroundColor: Colors.blue.medium }]}>
          <Text style={[styles.badgeText, { color: Colors.white }]}>
            {count}
          </Text>
        </View>
      )}
    </BaseButton>
  );
};

const styles = StyleSheet.create({
  badge: {
    position: "absolute",
    top: 0,
    right: 0,
    borderRadius: 4,
    minWidth: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "600",
  },
});

export default FilterButton;
