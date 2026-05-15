import { Feather } from "@expo/vector-icons";
import { Stack, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HeaderLeft } from "shared/components";
import { useChatContext } from "src/contexts/ChatContext";
import {
  BroadcastSystemMessage,
  ChatErrorBoundary,
  createMessageFooter,
  CustomMessageAvatar,
  CustomMessageInput,
  EntityChatHeader,
  getChannelDisplayName,
  type HeaderMember,
} from "src/features/chat";
import type { ChatChannelType } from "src/features/chat/types";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useTenant } from "src/stores/tenantStore";
import { useUserProfile } from "src/stores/userProfileStore";
import type {
  Message,
  SendMessageAPIResponse,
  Channel as StreamChannel,
} from "stream-chat";
import { Channel, MessageInput, MessageList } from "stream-chat-expo";

export default function ChatScreen() {
  const themeColors = useThemeColors();
  const {
    channelId,
    messageId,
    type: routeType,
  } = useLocalSearchParams<{
    channelId: string;
    messageId?: string;
    type: string;
  }>();
  const {
    client,
    isConnected,
    isConnecting,
    connectionError,
    retryConnection,
  } = useChatContext();
  const tenant = useTenant();
  const userProfile = useUserProfile();
  const { bottom } = useSafeAreaInsets();

  const [channel, setChannel] = useState<StreamChannel | null>(null);
  const [isLoadingChannel, setIsLoadingChannel] = useState(true);
  const [channelError, setChannelError] = useState<string | null>(null);
  const [memberCount, setMemberCount] = useState(0);
  const [headerMembers, setHeaderMembers] = useState<HeaderMember[]>([]);
  const [channelName, setChannelName] = useState("");

  const type = routeType as ChatChannelType;

  const isBroadcast = type === "broadcast";

  const doSendMessageRequest = useCallback(
    async (
      _channelId: string,
      messageData: Message,
    ): Promise<SendMessageAPIResponse> => {
      if (!channel) throw new Error("Channel not initialized");
      const result = await channel.sendMessage({
        ...messageData,
        tenantId: tenant?.id,
      } as Message);
      if (
        (type === "pin" || type === "incident") &&
        (channel.data as Record<string, unknown>)?.hasUserMessages !== true
      ) {
        (channel.updatePartial as Function)({
          set: { hasUserMessages: true },
        }).catch(() => {});
      }
      return result;
    },
    [channel, tenant?.id, type],
  );

  useEffect(() => {
    if (!client || !isConnected || !channelId) return;

    let cancelled = false;

    const init = async () => {
      setIsLoadingChannel(true);
      setChannelError(null);

      try {
        const streamChannel = client.channel(type, channelId);
        await streamChannel.watch();
        if (cancelled) return;

        setChannel(streamChannel);
        const members = streamChannel.state.members || {};
        setMemberCount(Object.keys(members).length);
        setHeaderMembers(
          Object.values(members).map((m) => ({
            name: m.user?.name || "",
            image: (m.user as any)?.image,
          })),
        );
        const displayName = getChannelDisplayName(
          streamChannel,
          type,
          client.userID as string,
        );
        setChannelName(displayName);
      } catch {
        if (cancelled) return;
        setChannelError("Failed to load chat. Please try again.");
      } finally {
        if (!cancelled) setIsLoadingChannel(false);
      }
    };

    init();

    return () => {
      cancelled = true;
    };
  }, [client, isConnected, channelId, type]);

  useEffect(() => {
    if (!channel) return;

    const handleMemberUpdate = () => {
      const members = channel.state.members || {};
      setMemberCount(Object.keys(members).length);
      setHeaderMembers(
        Object.values(members).map((m) => ({
          name: m.user?.name || "",
          image: (m.user as any)?.image,
        })),
      );
    };

    channel.on("member.added", handleMemberUpdate);
    channel.on("member.removed", handleMemberUpdate);

    return () => {
      channel.off("member.added", handleMemberUpdate);
      channel.off("member.removed", handleMemberUpdate);
    };
  }, [channel, client]);

  const messageActions: React.ComponentProps<typeof Channel>["messageActions"] =
    useCallback(
      ({
        isMyMessage,
        copyMessage,
        deleteMessage,
        editMessage,
        quotedReply,
      }) => {
        if (isMyMessage) {
          return [quotedReply, copyMessage, editMessage, deleteMessage].filter(
            Boolean,
          );
        }
        return [quotedReply, copyMessage].filter(Boolean);
      },
      [],
    );

  const InputComponent = useCallback(() => <CustomMessageInput />, []);

  const MessageFooter = useMemo(
    () => createMessageFooter(type, channelId || ""),
    [type, channelId],
  );

  if (connectionError) {
    return (
      <>
        <Stack.Screen
          options={{
            title: "",
            headerLeft: () => <HeaderLeft />,
            headerStyle: { backgroundColor: themeColors.ui.background },
            headerTintColor: themeColors.ui.text,
          }}
        />
        <View
          style={[
            styles.centerContainer,
            { backgroundColor: themeColors.ui.background },
          ]}
        >
          <Feather
            name="wifi-off"
            size={48}
            color={themeColors.ui.textSecondary}
          />
          <Text style={[styles.errorText, { color: themeColors.ui.text }]}>
            Unable to connect to chat
          </Text>
          <Text
            style={[
              styles.errorSubtext,
              { color: themeColors.ui.textSecondary },
            ]}
          >
            Please check your connection and try again
          </Text>
          <Pressable
            style={[
              styles.retryButton,
              { backgroundColor: themeColors.blue.medium },
            ]}
            onPress={retryConnection}
          >
            <Text
              style={[styles.retryButtonText, { color: themeColors.white }]}
            >
              Tap to retry
            </Text>
          </Pressable>
        </View>
      </>
    );
  }

  if (!client || !isConnected) {
    return (
      <>
        <Stack.Screen
          options={{
            title: "",
            headerLeft: () => <HeaderLeft />,
            headerStyle: { backgroundColor: themeColors.ui.background },
            headerTintColor: themeColors.ui.text,
          }}
        />
        <View
          style={[
            styles.centerContainer,
            { backgroundColor: themeColors.ui.background },
          ]}
        >
          <Text
            style={[styles.statusText, { color: themeColors.ui.textSecondary }]}
          >
            Chat is not available
          </Text>
        </View>
      </>
    );
  }

  if (channelError) {
    return (
      <>
        <Stack.Screen
          options={{
            title: "",
            headerLeft: () => <HeaderLeft />,
            headerStyle: { backgroundColor: themeColors.ui.background },
            headerTintColor: themeColors.ui.text,
          }}
        />
        <View
          style={[
            styles.centerContainer,
            { backgroundColor: themeColors.ui.background },
          ]}
        >
          <Feather
            name="alert-circle"
            size={48}
            color={themeColors.red.medium}
          />
          <Text style={[styles.errorText, { color: themeColors.ui.text }]}>
            {channelError}
          </Text>
          <Pressable
            style={[
              styles.retryButton,
              { backgroundColor: themeColors.blue.medium },
            ]}
            onPress={retryConnection}
          >
            <Text
              style={[styles.retryButtonText, { color: themeColors.white }]}
            >
              Try again
            </Text>
          </Pressable>
        </View>
      </>
    );
  }

  if (isConnecting || isLoadingChannel || !channel) {
    return (
      <>
        <Stack.Screen
          options={{
            title: "",
            headerLeft: () => <HeaderLeft />,
            headerStyle: { backgroundColor: themeColors.ui.background },
            headerTintColor: themeColors.ui.text,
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
            style={[styles.statusText, { color: themeColors.ui.textSecondary }]}
          >
            Loading chat...
          </Text>
        </View>
      </>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: isBroadcast
            ? "PIN ANNOUNCEMENTS"
            : type === "direct"
              ? channelName || "Direct Message"
              : channelName || "Group Chat",
          headerLeft: () => <HeaderLeft />,
          headerStyle: { backgroundColor: themeColors.ui.background },
          headerTintColor: themeColors.ui.text,
          headerTitleStyle: { color: themeColors.ui.text },
        }}
      />
      <ChatErrorBoundary
        fallbackTitle="Chat unavailable"
        fallbackMessage="We couldn't load this conversation. Please try again."
      >
        <Channel
          channel={channel}
          messageId={messageId}
          keyboardVerticalOffset={75}
          MessageAvatar={isBroadcast ? () => null : CustomMessageAvatar}
          MessageFooter={isBroadcast ? () => null : MessageFooter}
          MessageSimple={isBroadcast ? BroadcastSystemMessage : undefined}
          messageActions={isBroadcast ? () => [] : messageActions}
          hasCommands={false}
          doSendMessageRequest={doSendMessageRequest}
          Input={isBroadcast ? undefined : InputComponent}
        >
          <View
            style={[
              styles.chatContainer,
              {
                backgroundColor: themeColors.ui.background,
                paddingBottom: Math.max(bottom, 16),
              },
            ]}
          >
            {type !== "direct" && type !== "broadcast" && (
              <EntityChatHeader
                channelId={channelId || ""}
                channelType={type}
                memberCount={memberCount}
                members={headerMembers}
              />
            )}
            {type === "broadcast" && (
              <View
                style={[
                  styles.broadcastSubtitle,
                  {
                    backgroundColor: themeColors.purple.light,
                    borderBottomColor: themeColors.purple.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.broadcastSubtitleText,
                    { color: themeColors.ui.textSecondary },
                  ]}
                >
                  Tips, news, and announcements from the Pin team
                </Text>
              </View>
            )}
            <MessageList />
            {isBroadcast &&
            !userProfile?.role.permissions.includes("chat.broadcast") ? (
              <View style={styles.readOnlyBanner}>
                <Text
                  style={[
                    styles.readOnlyBannerText,
                    { color: themeColors.gray.medium },
                  ]}
                >
                  Only admins can send messages
                </Text>
              </View>
            ) : (
              <MessageInput />
            )}
          </View>
        </Channel>
      </ChatErrorBoundary>
    </>
  );
}

const styles = StyleSheet.create({
  chatContainer: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  statusText: {
    marginTop: 12,
    fontSize: 14,
    textAlign: "center",
  },
  errorText: {
    marginTop: 16,
    fontSize: 16,
    textAlign: "center",
    fontWeight: "500",
  },
  errorSubtext: {
    marginTop: 8,
    fontSize: 14,
    textAlign: "center",
  },
  retryButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  broadcastSubtitle: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  broadcastSubtitleText: {
    fontSize: 13,
    textAlign: "center",
  },
  readOnlyBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingTop: 16,
  },
  readOnlyBannerText: {
    fontSize: 14,
  },
});
