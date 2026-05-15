import { useRouter } from "expo-router";
import { useCallback, useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useChatContext } from "src/contexts/ChatContext";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useChannelContext, useMessageContext } from "stream-chat-expo";
import type { StreamChatMember, StreamChatUser } from "../types";
import {
  calculateDetailedReadStatus,
  type ReadReceipt,
} from "../utils/readStatus";
import MessageReadStatus, { type ReadStatus } from "./MessageReadStatus";

interface MessageInfoRoute {
  pathname: string;
  params: Record<string, string>;
}

interface CustomMessageFooterProps {
  getMessageInfoRoute: (
    messageCreatedAt: string,
    currentUserId: string,
  ) => MessageInfoRoute;
}

function CustomMessageFooter({
  getMessageInfoRoute,
}: CustomMessageFooterProps) {
  const themeColors = useThemeColors();
  const { message, lastGroupMessage } = useMessageContext();
  const { channel } = useChannelContext();
  const { client } = useChatContext();
  const router = useRouter();

  const user = message.user as StreamChatUser | undefined;
  const firstName =
    user?.firstName || user?.name?.split(" ")[0] || user?.id || "Unknown";
  const isMyMessage = client?.userID === message.user?.id;

  const timeString = message.created_at
    ? new Date(message.created_at).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  const { status, receipts } = useMemo(() => {
    if (!isMyMessage) {
      return { status: "sent" as ReadStatus, receipts: [] as ReadReceipt[] };
    }

    if (message.status === "sending") {
      return { status: "sending" as ReadStatus, receipts: [] as ReadReceipt[] };
    }

    const members = Object.values(
      channel?.state?.members || {},
    ) as StreamChatMember[];
    if (members.length === 0 || !message.created_at) {
      return { status: "sent" as ReadStatus, receipts: [] as ReadReceipt[] };
    }

    const memberArray = members.map((m) => ({
      user_id: m.user_id,
      user: {
        id: m.user?.id,
        name: m.user?.name,
        image: m.user?.image,
      },
    }));

    return calculateDetailedReadStatus(
      message.created_at,
      message.user?.id || "",
      memberArray,
      channel?.state?.read || {},
    );
  }, [isMyMessage, message, channel?.state?.members, channel?.state?.read]);

  const handleReadStatusPress = useCallback(() => {
    if (receipts.length > 0 && message.created_at) {
      const route = getMessageInfoRoute(
        new Date(message.created_at).toISOString(),
        client?.userID || "",
      );
      router.push(route as any);
    }
  }, [
    router,
    getMessageInfoRoute,
    message.created_at,
    client?.userID,
    receipts.length,
  ]);

  const showMetaDetails = lastGroupMessage;

  if (isMyMessage && showMetaDetails) {
    return (
      <Pressable
        style={({ pressed }) => [
          styles.messageFooterRight,
          pressed && styles.messageFooterPressed,
        ]}
        onPress={handleReadStatusPress}
        disabled={receipts.length === 0}
      >
        <Text style={[styles.senderName, { color: themeColors.ui.textMuted }]}>
          You
          <Text
            style={[styles.timestamp, { color: themeColors.ui.textSecondary }]}
          >
            {" "}
            • {timeString}
          </Text>
        </Text>
        <MessageReadStatus status={status} style={styles.readStatusIcon} />
      </Pressable>
    );
  }

  if (isMyMessage) {
    return (
      <View style={styles.messageFooterRight}>
        <Text
          style={[styles.timestamp, { color: themeColors.ui.textSecondary }]}
        >
          {timeString}
        </Text>
      </View>
    );
  }

  if (showMetaDetails) {
    return (
      <View style={styles.messageFooterLeft}>
        <Text style={[styles.senderName, { color: themeColors.ui.textMuted }]}>
          {firstName}
        </Text>
        <Text
          style={[styles.timestamp, { color: themeColors.ui.textSecondary }]}
        >
          {" "}
          • {timeString}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.messageFooterLeft}>
      <Text style={[styles.timestamp, { color: themeColors.ui.textSecondary }]}>
        {timeString}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  messageFooterLeft: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
    alignSelf: "flex-start",
  },
  messageFooterRight: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
    alignSelf: "flex-end",
  },
  messageFooterPressed: {
    opacity: 0.6,
  },
  senderName: {
    fontSize: 11,
    fontWeight: "600",
  },
  timestamp: {
    fontSize: 11,
  },
  readStatusIcon: {
    marginLeft: 6,
  },
});

export default CustomMessageFooter;
