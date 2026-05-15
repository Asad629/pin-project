import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useCallback, useMemo, useRef } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useChatContext } from "src/contexts/ChatContext";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useTenant } from "src/stores/tenantStore";
import type { LocalMessage } from "stream-chat";
import { Channel, MessageInput, MessageList } from "stream-chat-expo";
import { useChannelMembers } from "../hooks/useChannelMembers";
import { useEntityChannel } from "../hooks/useEntityChannel";
import { useMentionHandling } from "../hooks/useMentionHandling";
import { useMessageFilters } from "../hooks/useMessageFilters";
import { createFilteredMessage } from "../utils/createFilteredMessage";
import { createMessageFooter } from "../utils/createMessageFooter";
import CustomMessageAvatar from "./CustomMessageAvatar";
import CustomMessageInput, { type UpdateModeRef } from "./CustomMessageInput";
import EntityChatHeader from "./EntityChatHeader";
import MentionAutoCompleteSuggestionList from "./MentionAutoCompleteSuggestionList";
import MentionAutoFillHandler from "./MentionAutoFillHandler";

interface EntityChatTabProps {
  entityId: string;
  entityType: "pin" | "incident";
  followers: Array<{ id: string }> | undefined;
  updateFollowers: (followerIds: string[]) => Promise<unknown>;
  MessageSystem?: React.ComponentType<{ message: LocalMessage }>;
  isVisible?: boolean;
  messageId?: string;
}

const EntityChatTab = ({
  entityId,
  entityType,
  followers,
  updateFollowers,
  MessageSystem,
  isVisible = true,
  messageId,
}: EntityChatTabProps) => {
  const themeColors = useThemeColors();
  const {
    client,
    isConnected,
    isConnecting,
    connectionError,
    retryConnection,
  } = useChatContext();
  const tenant = useTenant();
  const { bottom } = useSafeAreaInsets();
  const updateModeRef = useRef<UpdateModeRef | null>(null);

  const { channel, isLoadingChannel, channelError, isAccessRestricted } =
    useEntityChannel({
      client,
      isConnected,
      entityId,
      entityType,
    });

  const {
    memberCount,
    headerMembers,
    channelMemberIds: memberIds,
  } = useChannelMembers(channel, client);

  const {
    showLogsOnly,
    showUpdatesOnly,
    showMessagesOnly,
    updateCount,
    handleToggleLogsFilter,
    handleToggleUpdatesFilter,
    handleToggleMessagesFilter,
  } = useMessageFilters(channel);

  const {
    pendingMention,
    pendingMentionQuery,
    channelMemberIds,
    handleSelectMember,
    handleSelectNonMember,
    handleMentionInserted,
    doSendMessageRequest,
  } = useMentionHandling({
    channel,
    entityId,
    followers,
    updateFollowers,
    updateModeRef,
    tenantId: tenant?.id,
  });

  const effectiveMemberIds = useMemo(() => {
    const merged = new Set(memberIds);
    channelMemberIds.forEach((id) => merged.add(id));
    return merged;
  }, [memberIds, channelMemberIds]);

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

  const MessageFooter = useMemo(
    () =>
      channel?.id ? createMessageFooter(entityType, channel.id) : () => null,
    [entityType, channel?.id],
  );

  const FilteredMessage = useMemo(
    () =>
      createFilteredMessage(showLogsOnly, showUpdatesOnly, showMessagesOnly),
    [showLogsOnly, showUpdatesOnly, showMessagesOnly],
  );

  const AutoCompleteSuggestionListComponent = useCallback(
    () => (
      <MentionAutoCompleteSuggestionList
        channelMemberIds={effectiveMemberIds}
        currentUserId={client?.userID}
        onSelectMember={handleSelectMember}
        onSelectNonMember={handleSelectNonMember}
      />
    ),
    [
      effectiveMemberIds,
      client?.userID,
      handleSelectMember,
      handleSelectNonMember,
    ],
  );

  const InputComponent = useCallback(
    () => <CustomMessageInput updateModeRef={updateModeRef} showUpdateMode />,
    [],
  );

  if (connectionError) {
    return (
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
          style={[styles.errorSubtext, { color: themeColors.ui.textSecondary }]}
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
          <Text style={[styles.retryButtonText, { color: themeColors.white }]}>
            Tap to retry
          </Text>
        </Pressable>
      </View>
    );
  }

  if (!client || !isConnected) {
    return (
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
    );
  }

  if (channelError) {
    return (
      <View
        style={[
          styles.centerContainer,
          { backgroundColor: themeColors.ui.background },
        ]}
      >
        {isAccessRestricted ? (
          <>
            <Feather
              name="lock"
              size={48}
              color={themeColors.ui.textSecondary}
            />
            <Text
              style={[
                styles.statusText,
                { color: themeColors.ui.textSecondary },
              ]}
            >
              Follow this {entityType} to join chat
            </Text>
          </>
        ) : (
          <>
            <Feather
              name="message-square"
              size={48}
              color={themeColors.ui.textSecondary}
            />
            <Text style={[styles.errorText, { color: themeColors.ui.text }]}>
              Failed to Connect to Chat
            </Text>
            <Text
              style={[
                styles.errorSubtext,
                { color: themeColors.ui.textSecondary },
              ]}
            >
              {channelError}
            </Text>
          </>
        )}
      </View>
    );
  }

  if (isConnecting || isLoadingChannel || !channel) {
    return isVisible ? (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={themeColors.blue.medium} />
        <Text
          style={[styles.statusText, { color: themeColors.ui.textSecondary }]}
        >
          Loading chat...
        </Text>
      </View>
    ) : null;
  }

  if (!isVisible) return null;

  return (
    <Channel
      key={
        showLogsOnly
          ? "logs-only"
          : showUpdatesOnly
            ? "updates-only"
            : showMessagesOnly
              ? "messages-only"
              : "all-messages"
      }
      channel={channel}
      messageId={messageId}
      keyboardVerticalOffset={124}
      MessageAvatar={CustomMessageAvatar}
      MessageFooter={MessageFooter}
      MessageSimple={FilteredMessage}
      MessageSystem={
        showUpdatesOnly || showMessagesOnly
          ? () => null
          : (MessageSystem ?? undefined)
      }
      messageActions={messageActions}
      hasCommands={false}
      doSendMessageRequest={doSendMessageRequest}
      AutoCompleteSuggestionList={AutoCompleteSuggestionListComponent}
      Input={InputComponent}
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
        <EntityChatHeader
          channelId={entityId}
          channelType={entityType}
          memberCount={memberCount}
          members={headerMembers}
          rightElement={
            <View style={styles.filterRow}>
              <TouchableOpacity
                style={[
                  styles.messagesFilterButton,
                  {
                    backgroundColor: showMessagesOnly
                      ? themeColors.blue.dark
                      : themeColors.blue.lightest,
                    borderColor: showMessagesOnly
                      ? themeColors.blue.dark
                      : themeColors.ui.border,
                  },
                ]}
                onPress={handleToggleMessagesFilter}
                activeOpacity={0.7}
              >
                <Feather
                  name="message-circle"
                  size={18}
                  color={
                    showMessagesOnly
                      ? themeColors.white
                      : themeColors.blue.medium
                  }
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.updatesFilterButton,
                  {
                    backgroundColor: showUpdatesOnly
                      ? themeColors.green.dark
                      : themeColors.green.lightest,
                    borderColor: showUpdatesOnly
                      ? themeColors.green.dark
                      : themeColors.ui.border,
                  },
                ]}
                onPress={handleToggleUpdatesFilter}
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons
                  name="bullhorn"
                  size={18}
                  color={
                    showUpdatesOnly ? themeColors.white : themeColors.green.dark
                  }
                />
                {updateCount > 0 && (
                  <View
                    style={[
                      styles.updateBadge,
                      {
                        backgroundColor: showUpdatesOnly
                          ? themeColors.ui.background
                          : themeColors.green.dark,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.updateBadgeText,
                        {
                          color: showUpdatesOnly
                            ? themeColors.green.dark
                            : themeColors.white,
                        },
                      ]}
                    >
                      {updateCount > 99 ? "99+" : updateCount}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.logsFilterButton,
                  {
                    backgroundColor: showLogsOnly
                      ? themeColors.blue.dark
                      : themeColors.ui.card,
                    borderColor: showLogsOnly
                      ? themeColors.blue.dark
                      : themeColors.ui.border,
                  },
                ]}
                onPress={handleToggleLogsFilter}
                activeOpacity={0.7}
              >
                <Feather
                  name="list"
                  size={18}
                  color={
                    showLogsOnly
                      ? themeColors.white
                      : themeColors.ui.textSecondary
                  }
                />
              </TouchableOpacity>
            </View>
          }
        />
        <MessageList />
        <MessageInput />
        <MentionAutoFillHandler
          pendingMention={pendingMention}
          pendingQuery={pendingMentionQuery}
          onMentionInserted={handleMentionInserted}
        />
      </View>
    </Channel>
  );
};

const styles = StyleSheet.create({
  chatContainer: {
    flex: 1,
  },
  centerContainer: {
    padding: 160,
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
  filterRow: {
    flexDirection: "row",
    gap: 8,
  },
  updatesFilterButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  updateBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  updateBadgeText: {
    fontSize: 10,
    fontWeight: "700",
  },
  messagesFilterButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  logsFilterButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
});

export default EntityChatTab;
