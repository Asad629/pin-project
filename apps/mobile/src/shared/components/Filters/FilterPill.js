import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

const FilterPill = ({
  label,
  count,
  isActive,
  onPress,
  disabled = false,
  icon,
  iconColor,
  iconLibrary = "feather",
  style,
}) => {
  const Colors = useThemeColors();
  const IconComponent =
    iconLibrary === "material" ? MaterialCommunityIcons : Feather;

  return (
    <TouchableOpacity
      style={[
        styles.pill,
        { backgroundColor: Colors.ui.separator },
        isActive && { backgroundColor: Colors.blue.medium },
        disabled && styles.disabledPill,
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
    >
      {icon ? (
        <IconComponent
          name={icon}
          size={14}
          color={isActive ? "#FFFFFF" : iconColor || Colors.ui.textSecondary}
        />
      ) : null}
      <Text
        style={[
          styles.text,
          { color: Colors.ui.text },
          isActive && styles.activeText,
        ]}
      >
        {label}
      </Text>
      {count !== undefined && count !== null && (
        <View
          style={[
            styles.countBadge,
            { backgroundColor: Colors.ui.border },
            isActive && styles.activeCountBadge,
          ]}
        >
          <Text
            style={[
              styles.countText,
              { color: Colors.ui.text },
              isActive && styles.activeCountText,
            ]}
          >
            {count}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  pill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 10,
    marginBottom: 12,
    gap: 8,
  },
  disabledPill: {
    opacity: 0.5,
  },
  text: {
    fontSize: 13,
  },
  activeText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  countBadge: {
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 6,
  },
  activeCountBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.3)",
  },
  countText: {
    fontSize: 12,
    fontWeight: "600",
  },
  activeCountText: {
    color: "#FFFFFF",
  },
});

export default FilterPill;
