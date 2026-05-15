import { Stack, useLocalSearchParams } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { HeaderLeft } from "shared/components";
import { useChatContext } from "src/contexts/ChatContext";
import {
  MessageReceiptList,
  safeStopWatching,
  type StreamChatMember,
} from "src/features/chat";
import type { ReadReceipt } from "src/features/chat/utils/readStatus";
import { useThemeColors } from "src/hooks/useThemeColors";
import { Channel as StreamChannel } from "stream-chat";

export default function ChatMessageInfoScreen() {
  const themeColors = useThemeColors();
  const params = useLocalSearchParams();
  const type = params.type as string;
  const channelId = params.channelId as string;
  const messageCreatedAt = params.messageCreatedAt as string;
  const currentUserId = params.currentUserId as string;

  const { client, isConnected } = useChatContext();

  const [channel, setChannel] = useState<StreamChannel | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!client || !isConnected || !channelId) {
      setIsLoading(false);
      return;
    }

    const loadChannel = async () => {
      try {
        const streamChannel = client.channel(type, channelId);
        await streamChannel.watch();
        setChannel(streamChannel);
      } catch {
        setError("Failed to load message info");
      } finally {
        setIsLoading(false);
      }
    };

    loadChannel();

    return () => {
      safeStopWatching(channel);
    };
  }, [client, isConnected, channelId]);

  const { readReceipts, unreadReceipts } = useMemo(() => {
    if (!channel?.state?.members || !messageCreatedAt) {
      return { readReceipts: [], unreadReceipts: [] };
    }

    const messageTime = new Date(messageCreatedAt).getTime();
    const allReceipts: ReadReceipt[] = [];
    const members = channel.state.members;
    const read = channel.state.read || {};

    Object.values(members).forEach((member: StreamChatMember) => {
      if (member.user_id === currentUserId) return;

      const memberReadState = read[member.user_id];
      const lastRead = memberReadState?.last_read;
      const lastReadTime = lastRead ? new Date(lastRead).getTime() : 0;
      const hasRead = lastReadTime >= messageTime;

      const readAtString =
        hasRead && lastRead
          ? lastRead instanceof Date
            ? lastRead.toISOString()
            : String(lastRead)
          : null;

      allReceipts.push({
        userId: member.user_id,
        name: member.user?.name || member.user_id,
        image: member.user?.image,

        readAt: readAtString,
      });
    });

    return {
      readReceipts: allReceipts.filter((r) => r.readAt !== null),
      unreadReceipts: allReceipts.filter((r) => r.readAt === null),
    };
  }, [
    channel?.state?.members,
    channel?.state?.read,
    messageCreatedAt,
    currentUserId,
  ]);

  const sections = useMemo(() => {
    const result: { title: string; data: ReadReceipt[] }[] = [];
    if (readReceipts.length > 0) {
      result.push({ title: "Read by", data: readReceipts });
    }
    if (unreadReceipts.length > 0) {
      result.push({ title: "Delivered to", data: unreadReceipts });
    }
    return result;
  }, [readReceipts, unreadReceipts]);

  if (isLoading) {
    return (
      <>
        <Stack.Screen
          options={{
            title: "Message Info",
            headerLeft: () => <HeaderLeft />,
            headerStyle: { backgroundColor: themeColors.ui.background },
            headerTintColor: themeColors.ui.text,
            headerTitleStyle: { color: themeColors.ui.text },
          }}
        />
        <View
          style={[
            styles.centerContainer,
            { backgroundColor: themeColors.ui.background },
          ]}
        >
          <ActivityIndicator size="large" color={themeColors.blue.medium} />
          <Text
            style={[
              styles.loadingText,
              { color: themeColors.ui.textSecondary },
            ]}
          >
            Loading...
          </Text>
        </View>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Stack.Screen
          options={{
            title: "Message Info",
            headerLeft: () => <HeaderLeft />,
            headerStyle: { backgroundColor: themeColors.ui.background },
            headerTintColor: themeColors.ui.text,
            headerTitleStyle: { color: themeColors.ui.text },
          }}
        />
        <View
          style={[
            styles.centerContainer,
            { backgroundColor: themeColors.ui.background },
          ]}
        >
          <Text style={[styles.errorText, { color: themeColors.ui.text }]}>
            {error}
          </Text>
        </View>
      </>
    );
  }

  if (!client || !channel || !messageCreatedAt) {
    return (
      <>
        <Stack.Screen
          options={{
            title: "Message Info",
            headerLeft: () => <HeaderLeft />,
            headerStyle: { backgroundColor: themeColors.ui.background },
            headerTintColor: themeColors.ui.text,
            headerTitleStyle: { color: themeColors.ui.text },
          }}
        />
        <View
          style={[
            styles.centerContainer,
            { backgroundColor: themeColors.ui.background },
          ]}
        >
          <Text
            style={[styles.emptyText, { color: themeColors.ui.textSecondary }]}
          >
            Unable to load message info
          </Text>
        </View>
      </>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: "Message Info",
          headerLeft: () => <HeaderLeft />,
          headerStyle: { backgroundColor: themeColors.ui.background },
          headerTintColor: themeColors.ui.text,
          headerTitleStyle: { color: themeColors.ui.text },
        }}
      />
      <MessageReceiptList sections={sections} />
    </>
  );
}

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  errorText: {
    fontSize: 16,
    textAlign: "center",
  },
  emptyText: {
    fontSize: 16,
    textAlign: "center",
  },
});
