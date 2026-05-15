import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

import { Feather, Ionicons } from "@expo/vector-icons";

interface StatusTagProps {
  type?:
    | "urgent"
    | "private"
    | "recurring"
    | "paused"
    | "ended"
    | "group"
    | "ai";
  text?: string;
  icon?: string;
  backgroundColor?: string;
  textColor?: string;
  iconColor?: string;
  size?: "small" | "medium";
  borderColor?: string;
  borderWidth?: number;
}

const StatusTag = ({
  type,
  text,
  icon,
  backgroundColor,
  textColor,
  iconColor,
  size = "small",
  borderColor,
  borderWidth,
}: StatusTagProps) => {
  const Colors = useThemeColors();

  const getDefaultProps = () => {
    switch (type) {
      case "urgent":
        return {
          text: "High priority",
          icon: "alert-circle",
          backgroundColor: Colors.iconBg.red,
          textColor: Colors.red.medium,
          iconColor: Colors.red.medium,
        };
      case "private":
        return {
          text: "Private",
          icon: "lock",
          backgroundColor: Colors.iconBg.gray,
          textColor: Colors.ui.textSecondary,
          iconColor: Colors.ui.textSecondary,
        };
      case "recurring":
        return {
          text: "Recurring",
          icon: "repeat",
          backgroundColor: Colors.iconBg.purple,
          textColor: Colors.purple.medium,
          iconColor: Colors.purple.medium,
        };
      case "paused":
        return {
          text: "Paused",
          icon: "pause-circle",
          backgroundColor: Colors.iconBg.orange,
          textColor: Colors.orange.medium,
          iconColor: Colors.orange.medium,
        };
      case "ended":
        return {
          text: "Ended",
          icon: "stop-circle",
          backgroundColor: Colors.iconBg.gray,
          textColor: Colors.ui.textSecondary,
          iconColor: Colors.ui.textSecondary,
        };
      case "group":
        return {
          text: "Group",
          icon: "layers",
          backgroundColor: Colors.iconBg.blue,
          textColor: Colors.blue.medium,
          iconColor: Colors.blue.medium,
        };
      case "ai":
        return {
          text: "AI Generated",
          icon: "sparkles",
          backgroundColor: Colors.iconBg.purple,
          textColor: Colors.purple.medium,
          iconColor: Colors.purple.medium,
        };
      default:
        return {
          text: "Status",
          icon: "info",
          backgroundColor: Colors.iconBg.gray,
          textColor: Colors.ui.textSecondary,
          iconColor: Colors.ui.textSecondary,
        };
    }
  };

  const getDefaultContainerProps = () => {
    switch (size) {
      case "small":
        return {
          paddingVertical: 2,
          paddingHorizontal: 10,
          borderRadius: 999,
        };
      case "medium":
        return {
          paddingVertical: 12,
          paddingHorizontal: 12,
          borderRadius: 8,
        };
      default:
        return {};
    }
  };

  const defaults = getDefaultProps();
  const containerDefaults = getDefaultContainerProps();
  const finalProps = {
    text: text ?? defaults.text,
    icon: icon ?? defaults.icon,
    backgroundColor: backgroundColor ?? defaults.backgroundColor,
    textColor: textColor ?? defaults.textColor,
    iconColor: iconColor ?? defaults.iconColor,
    borderColor,
    borderWidth,
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: finalProps.backgroundColor,
          borderColor: finalProps.borderColor,
          borderWidth: finalProps.borderWidth,
        },
        containerDefaults,
      ]}
    >
      {type === "ai" ? (
        <Ionicons name="sparkles" size={12} color={finalProps.iconColor} />
      ) : (
        <Feather
          name={finalProps.icon as any}
          size={12}
          color={finalProps.iconColor}
        />
      )}
      <Text
        style={[styles.text, { color: finalProps.textColor, flexShrink: 1 }]}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {finalProps.text}
      </Text>
    </View>
  );
};

export default StatusTag;

const styles = StyleSheet.create({
  containerWrapper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: 8,
  },
  container: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    alignSelf: "flex-start",
    flexShrink: 1,
    maxWidth: "100%",
  },
  text: {
    fontSize: 12,
    fontWeight: "500",
  },
});
