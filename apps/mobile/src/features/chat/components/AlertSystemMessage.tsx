import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import type { ColorPalette } from "shared/colors";
import { useThemeColors } from "src/hooks/useThemeColors";
import { parseLogDate } from "src/utils/dateUtils";
import type { MessageWithCustomData } from "../types";

interface AlertSystemMessageProps {
  message: MessageWithCustomData;
}

function getAlertConfig(colors: ColorPalette) {
  return {
    info: {
      backgroundColor: colors.blue.lightest,
      borderColor: colors.blue.medium,
      icon: "info" as const,
      iconColor: colors.blue.medium,
      titleColor: colors.blue.medium,
    },
    warning: {
      backgroundColor: colors.orange.lightest,
      borderColor: colors.orange.medium,
      icon: "alert-triangle" as const,
      iconColor: colors.orange.medium,
      titleColor: colors.orange.medium,
    },
    error: {
      backgroundColor: colors.red.lightest,
      borderColor: colors.red.medium,
      icon: "alert-circle" as const,
      iconColor: colors.red.medium,
      titleColor: colors.red.medium,
    },
  };
}

const AlertSystemMessage: React.FC<AlertSystemMessageProps> = ({ message }) => {
  const themeColors = useThemeColors();
  const alertConfig = getAlertConfig(themeColors);
  const alertLevel =
    (message.alertLevel as keyof ReturnType<typeof getAlertConfig>) || "info";
  const config = alertConfig[alertLevel];

  const timeString = parseLogDate(message.created_at);

  return (
    <View style={styles.wrapper}>
      <View style={styles.metaHeader}>
        <View
          style={[
            styles.avatarCircle,
            { backgroundColor: themeColors.ui.separator },
          ]}
        >
          <Feather name="cpu" size={8} color={themeColors.ui.textSecondary} />
        </View>
        <Text
          style={[styles.metaText, { color: themeColors.ui.textSecondary }]}
        >
          System
        </Text>
        {timeString ? (
          <>
            <View
              style={[
                styles.dotSeparator,
                { backgroundColor: themeColors.ui.textSecondary },
              ]}
            />
            <Text
              style={[styles.metaText, { color: themeColors.ui.textSecondary }]}
            >
              {timeString}
            </Text>
          </>
        ) : null}
      </View>

      <View
        style={[
          styles.container,
          {
            backgroundColor: config.backgroundColor,
            borderColor: config.borderColor,
          },
        ]}
      >
        <View
          style={[
            styles.iconCircle,
            { backgroundColor: config.iconColor + "15" },
          ]}
        >
          <Feather name={config.icon} size={18} color={config.iconColor} />
        </View>

        <View style={styles.content}>
          <Text style={[styles.bodyText, { color: themeColors.ui.textMuted }]}>
            {message.text}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignItems: "center",
  },
  metaHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  avatarCircle: {
    width: 14,
    height: 14,
    borderRadius: 7,
    alignItems: "center",
    justifyContent: "center",
  },
  metaText: {
    fontSize: 10,
    fontWeight: "500",
  },
  dotSeparator: {
    width: 2,
    height: 2,
    borderRadius: 1,
    opacity: 0.5,
  },
  container: {
    flexDirection: "row",
    width: "100%",
    maxWidth: 500,
    padding: 12,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: "flex-start",
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  content: {
    flex: 1,
    paddingLeft: 10,
    paddingBottom: 2,
    gap: 4,
  },
  bodyText: {
    fontSize: 14,
    lineHeight: 20,
  },
});

export default AlertSystemMessage;
