import { MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import { MessageSimple, useMessageContext } from "stream-chat-expo";
import type { MessageWithCustomData } from "../types";

interface CustomMessageProps {
  showLogsOnly?: boolean;
  showUpdatesOnly?: boolean;
  showMessagesOnly?: boolean;
}

const CustomMessage = ({
  showLogsOnly = false,
  showUpdatesOnly = false,
  showMessagesOnly = false,
}: CustomMessageProps) => {
  const themeColors = useThemeColors();
  const { message } = useMessageContext();
  const customData = message as unknown as MessageWithCustomData;
  const isUpdate = customData?.isUpdate === true;

  if (showLogsOnly) {
    return null;
  }

  if (showUpdatesOnly && !isUpdate) {
    return null;
  }

  if (showMessagesOnly && isUpdate) {
    return null;
  }

  if (isUpdate) {
    const senderName = (message.user?.name as string) || "Unknown";
    const timestamp = message.created_at
      ? new Date(message.created_at).toLocaleTimeString([], {
          hour: "numeric",
          minute: "2-digit",
        })
      : "";

    return (
      <View style={styles.updateContainer}>
        <View
          style={[
            styles.updateCard,
            {
              backgroundColor: themeColors.iconBg.green,
              borderColor: themeColors.green.dark,
            },
          ]}
        >
          <View style={styles.updateHeader}>
            <MaterialCommunityIcons
              name="bullhorn"
              size={16}
              color={themeColors.green.dark}
            />
            <Text
              style={[styles.updateLabel, { color: themeColors.green.dark }]}
            >
              UPDATE
            </Text>
          </View>
          <Text style={[styles.updateText, { color: themeColors.ui.text }]}>
            {message.text}
          </Text>
          <View style={styles.updateFooter}>
            <Text
              style={[styles.updateSender, { color: themeColors.ui.textMuted }]}
            >
              {senderName}
            </Text>
            <Text
              style={[
                styles.updateTimestamp,
                { color: themeColors.ui.textSecondary },
              ]}
            >
              {timestamp}
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return <MessageSimple />;
};

const styles = StyleSheet.create({
  updateContainer: {
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  updateCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  updateHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  updateLabel: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  updateText: {
    fontSize: 15,
    lineHeight: 20,
  },
  updateFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },
  updateSender: {
    fontSize: 12,
    fontWeight: "600",
  },
  updateTimestamp: {
    fontSize: 12,
  },
});

export default CustomMessage;
