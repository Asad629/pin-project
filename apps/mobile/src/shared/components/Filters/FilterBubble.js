import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

const FilterBubble = ({
  label,
  count,
  isActive,
  onPress,
  disabled = false,
  style,
}) => {
  const Colors = useThemeColors();

  return (
    <TouchableOpacity
      style={[
        styles.bubble,
        { backgroundColor: Colors.ui.separator },
        isActive && { backgroundColor: Colors.blue.medium },
        disabled && styles.disabledBubble,
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
    >
      <Text
        style={[
          styles.label,
          { color: Colors.ui.textSecondary },
          isActive && styles.activeLabel,
        ]}
      >
        {label}
      </Text>
      {count !== undefined && (
        <View
          style={[
            styles.countContainer,
            { backgroundColor: Colors.ui.border },
            isActive && { backgroundColor: Colors.blue.light },
          ]}
        >
          <Text
            style={[
              styles.count,
              { color: Colors.ui.textSecondary },
              isActive && { color: Colors.blue.medium },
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
  bubble: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  disabledBubble: {
    opacity: 0.5,
  },
  label: {
    fontSize: 14,
    marginRight: 6,
  },
  activeLabel: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  countContainer: {
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 6,
  },
  count: {
    fontSize: 12,
    fontWeight: "600",
  },
});

export default FilterBubble;
