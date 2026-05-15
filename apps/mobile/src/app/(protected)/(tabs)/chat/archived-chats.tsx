import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { memo, useCallback, useRef, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import type { SwipeableMethods } from "react-native-gesture-handler/ReanimatedSwipeable";
import { toast } from "sonner-native";
import {
  ConnectionError,
  LoadingState,
  SwipeableChatListItem,
} from "src/features/chat";
import { useArchivedChannels } from "src/features/chat/hooks/useArchivedChannels";
import type { ChatChannelType } from "src/features/chat/types";
import { navigateToChat } from "src/features/chat/utils/navigateToChat";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";

const EmptyArchivedState = memo(function EmptyArchivedState() {
  const themeColors = useThemeColors();
  return (
    <View style={styles.emptyContainer}>
      <Feather name="archive" size={48} color={themeColors.ui.textSecondary} />
      <Text style={[styles.emptyTitle, { color: themeColors.ui.text }]}>
        No archived chats
      </Text>
      <Text
        style={[
          styles.emptyDescription,
          { color: themeColors.ui.textSecondary },
        ]}
      >
        Archived chats will appear here. Swipe right on any chat to archive it.
      </Text>
    </View>
  );
});

export default function ArchivedChatsScreen() {
  const themeColors = useThemeColors();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const openSwipeableRef = useRef<SwipeableMethods | null>(null);

  const { channels, isLoading, error, refetch, unarchiveChannel } =
    useArchivedChannels();

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  const handleChannelPress = useCallback(
    (channelId: string, type: string) => {
      mixpanel.track("Archived Chat Opened", { channelId, type });
      navigateToChat(router, channelId, type as ChatChannelType);
    },
    [router],
  );

  const handleUnarchive = useCallback(
    async (channelId: string, type: string) => {
      openSwipeableRef.current?.close();
      mixpanel.track("Chat Unarchived", { channelId });

      try {
        await unarchiveChannel(channelId, type as ChatChannelType);
        toast.success("Chat restored");
      } catch {
        toast.error("Failed to restore chat");
      }
    },
    [unarchiveChannel],
  );

  const setOpenSwipeableRef = useCallback((ref: SwipeableMethods | null) => {
    if (openSwipeableRef.current && openSwipeableRef.current !== ref) {
      openSwipeableRef.current.close();
    }
    openSwipeableRef.current = ref;
  }, []);

  const renderChatItem = useCallback(
    ({ item }: { item: (typeof channels)[0] }) => (
      <SwipeableChatListItem
        channelId={item.channelId}
        channelName={item.channelName}
        type={item.type}
        memberNames={item.memberNames}
        otherMember={item.otherMember}
        groupMembers={item.groupMembers}
        department={item.department}
        lastMessage={item.lastMessage}
        lastMessageSender={item.lastMessageSender}
        lastMessageAt={item.lastMessageAt}
        unreadCount={item.unreadCount}
        isLastMessageMine={item.isLastMessageMine}
        lastMessageStatus={item.lastMessageStatus}
        isLastMessageUpdate={item.isLastMessageUpdate}
        status={item.status}
        onPress={() => handleChannelPress(item.channelId, item.type)}
        onArchive={(channelId) => handleUnarchive(channelId, item.type)}
        setOpenSwipeableRef={setOpenSwipeableRef}
        isArchived
      />
    ),
    [handleChannelPress, handleUnarchive, setOpenSwipeableRef],
  );

  const ListEmpty = useCallback(() => {
    if (isLoading && !refreshing && channels.length === 0) {
      return <LoadingState message="Loading archived chats..." />;
    }
    if (channels.length === 0) {
      return <EmptyArchivedState />;
    }
    return null;
  }, [isLoading, refreshing, channels.length]);

  if (error) {
    return <ConnectionError onRetry={refetch} />;
  }

  return (
    <View
      style={[styles.container, { backgroundColor: themeColors.ui.background }]}
    >
      <FlatList
        data={channels}
        keyExtractor={(item) => item.channelId}
        renderItem={renderChatItem}
        ListEmptyComponent={ListEmpty}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
  },
  emptyContainer: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
    paddingTop: 100,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginTop: 16,
  },
  emptyDescription: {
    fontSize: 15,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 22,
  },
});
