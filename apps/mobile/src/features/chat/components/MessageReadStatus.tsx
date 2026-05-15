import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, View, ViewStyle } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

export type ReadStatus = "sending" | "sent" | "read_partial" | "read_all";

interface MessageReadStatusProps {
  status: ReadStatus;
  onPress?: () => void;
  style?: ViewStyle;
}

const MessageReadStatus = ({
  status,
  onPress,
  style,
}: MessageReadStatusProps) => {
  const themeColors = useThemeColors();
  if (status === "sending") {
    return null;
  }

  const getIconConfig = () => {
    switch (status) {
      case "sent":
        return {
          name: "checkmark" as const,
          color: themeColors.ui.textSecondary,
        };
      case "read_partial":
        return { name: "checkmark" as const, color: themeColors.blue.medium };
      case "read_all":
        return {
          name: "checkmark-done" as const,
          color: themeColors.blue.medium,
        };
      default:
        return {
          name: "checkmark" as const,
          color: themeColors.ui.textSecondary,
        };
    }
  };

  const { name, color } = getIconConfig();

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={[styles.container, style]}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Ionicons name={name} size={16} color={color} />
      </Pressable>
    );
  }

  return (
    <View style={style}>
      <Ionicons name={name} size={16} color={color} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 2,
  },
});

export default MessageReadStatus;
