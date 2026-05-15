import { Feather } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface LocationInfoRowProps {
  locationName: string;
  canViewLocation: boolean;
  onPress: () => void;
  textColor?: string;
  disabled?: boolean;
}

const LocationInfoRow = ({
  locationName,
  canViewLocation,
  onPress,
  textColor,
  disabled = false,
}: LocationInfoRowProps) => {
  const Colors = useThemeColors();
  const isActionable = (canViewLocation || !!onPress) && !disabled;
  const resolvedTextColor = textColor || Colors.blue.medium;

  return (
    <Pressable
      style={[
        styles.container,
        { backgroundColor: Colors.ui.card, borderColor: Colors.ui.separator },
        disabled && styles.containerDisabled,
      ]}
      onPress={onPress}
      disabled={!isActionable}
    >
      <View style={styles.contentWrapper}>
        <Text style={[styles.labelText, { color: Colors.ui.textSecondary }]}>
          Location
        </Text>
        <Text
          style={[
            styles.locationText,
            { color: locationName ? resolvedTextColor : Colors.ui.textMuted },
            disabled && { color: Colors.ui.text },
          ]}
        >
          {locationName || "No location set"}
        </Text>
      </View>
      {isActionable && (
        <Feather
          name="chevron-right"
          size={18}
          color={Colors.ui.textSecondary}
        />
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 30,
  },
  containerDisabled: {
    opacity: 1,
  },
  contentWrapper: {
    flex: 1,
    gap: 12,
  },
  labelText: {
    fontSize: 14,
  },
  locationText: {
    fontSize: 14,
    fontWeight: "500",
  },
});

export default LocationInfoRow;
