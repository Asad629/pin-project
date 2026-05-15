import { Stack, useLocalSearchParams } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { HeaderLeft } from "shared/components";
import { useChatContext } from "src/contexts/ChatContext";
import {
  ParticipantsList,
  safeStopWatching,
  type ChatMember,
  type StreamChatMember,
} from "src/features/chat";
import { useThemeColors } from "src/hooks/useThemeColors";
import { Channel as StreamChannel } from "stream-chat";

export default function ChatParticipantsScreen() {
  const themeColors = useThemeColors();
  const { channelId, type } = useLocalSearchParams<{
    channelId: string;
    type: string;
  }>();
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
        setError("Failed to load participants");
      } finally {
        setIsLoading(false);
      }
    };

    loadChannel();

    return () => {
      safeStopWatching(channel);
    };
  }, [client, isConnected, channelId]);

  const members: ChatMember[] = useMemo(() => {
    if (!channel?.state?.members) return [];

    return Object.values(channel.state.members).map(
      (member: StreamChatMember) => ({
        id: member.user_id || member.user?.id || "",
        name: member.user?.name || member.user_id || "Unknown",
        image: member.user?.image,
      }),
    );
  }, [channel?.state?.members]);

  const headerTitle = type === "direct" ? "Conversation" : "Group Participants";

  if (isLoading) {
    return (
      <>
        <Stack.Screen
          options={{
            title: headerTitle,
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
            Loading participants...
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
            title: headerTitle,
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

  if (!client || !channel) {
    return (
      <>
        <Stack.Screen
          options={{
            title: headerTitle,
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
            Unable to load participants
          </Text>
        </View>
      </>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: headerTitle,
          headerLeft: () => <HeaderLeft />,
          headerStyle: { backgroundColor: themeColors.ui.background },
          headerTintColor: themeColors.ui.text,
          headerTitleStyle: { color: themeColors.ui.text },
        }}
      />
      <ParticipantsList members={members} />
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
