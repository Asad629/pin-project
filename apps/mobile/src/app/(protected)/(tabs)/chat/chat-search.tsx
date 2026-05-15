import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import SearchInput from "shared/components/ui/SearchInput";
import { useChatContext } from "src/contexts/ChatContext";
import AttachmentSearchResults from "src/features/chat/components/AttachmentSearchResults";
import type { ChannelAvatarProps } from "src/features/chat/components/ChannelAvatar";
import ChatListItem from "src/features/chat/components/ChatListItem";
import ChatSearchFilterPills from "src/features/chat/components/ChatSearchFilterPills";
import SearchResultItem from "src/features/chat/components/SearchResultItem";
import { useAttachmentSearch } from "src/features/chat/hooks/useAttachmentSearch";
import { useChannelSearch } from "src/features/chat/hooks/useChannelSearch";
import { useMessageSearch } from "src/features/chat/hooks/useMessageSearch";
import type {
  AttachmentFilterType,
  ChannelData,
  ChatChannelType,
  MessageSearchResult,
} from "src/features/chat/types";
import { getChannelDisplayName } from "src/features/chat/utils/channelName";
import { navigateToChat } from "src/features/chat/utils/navigateToChat";
import { transformChannel } from "src/features/chat/utils/transformChannel";
import { useThemeColors } from "src/hooks/useThemeColors";
import type { Channel, StreamChat } from "stream-chat";

function getAvatarPropsFromChannelData(
  data: ChannelData,
): Omit<ChannelAvatarProps, "type" | "size"> {
  return {
    otherMember: data.otherMember,
    groupMembers: data.groupMembers,
    department: data.department,
    memberCount: data.memberCount,
  };
}

function getAvatarPropsForMessageResult(
  result: MessageSearchResult,
  client: StreamChat | null,
  userId: string,
): Omit<ChannelAvatarProps, "type" | "size"> {
  const department =
    (result.channelType === "pin" || result.channelType === "department") &&
    result.departmentColor
      ? { color: result.departmentColor, icon: result.departmentIcon }
      : undefined;

  const cid = `${result.channelType}:${result.channelId}`;
  const activeChannel = client?.activeChannels[cid];

  if (activeChannel) {
    const data = transformChannel(activeChannel, userId);
    const props = getAvatarPropsFromChannelData(data);
    return { ...props, department: props.department || department };
  }

  return { department };
}

interface ChannelMatch {
  channel: Channel;
  channelId: string;
  channelName: string;
  type: ChatChannelType;
}

export default function ChatSearchScreen() {
  const themeColors = useThemeColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { client } = useChatContext();
  const inputRef = useRef<TextInput>(null);
  const [query, setQuery] = useState("");
  const [attachmentFilter, setAttachmentFilter] =
    useState<AttachmentFilterType | null>(null);

  const userId = client?.userID || "";

  const {
    results: messageResults,
    isSearching: isSearchingMessages,
    isLoadingMore,
    hasSearched: hasSearchedMessages,
    hasNextPage,
    loadMore,
  } = useMessageSearch(client, userId, query);

  const { channels: matchedChannels, isSearching: isSearchingChannels } =
    useChannelSearch(client, userId, query);

  const {
    results: attachmentResults,
    isSearching: isSearchingAttachments,
    hasSearched: hasSearchedAttachments,
    isLoadingMore: isLoadingMoreAttachments,
    hasNextPage: hasNextAttachmentPage,
    loadMore: loadMoreAttachments,
  } = useAttachmentSearch(client, userId, attachmentFilter);

  const isSearching = isSearchingMessages || isSearchingChannels;

  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const channelMatches = useMemo<ChannelMatch[]>(() => {
    return matchedChannels.map((channel) => {
      const channelId = channel.id || "";
      const type = (channel.type || "direct") as ChatChannelType;
      const displayName = getChannelDisplayName(channel, type, userId);
      return { channel, channelId, channelName: displayName, type };
    });
  }, [matchedChannels, userId]);

  const handleCancel = useCallback(() => {
    Keyboard.dismiss();
    router.back();
  }, [router]);

  const handleFilterChange = useCallback(
    (filter: AttachmentFilterType | null) => {
      setAttachmentFilter(filter);
      if (filter) {
        setQuery("");
        Keyboard.dismiss();
      }
    },
    [],
  );

  const handleTextChange = useCallback(
    (text: string) => {
      setQuery(text);
      if (text.length > 0 && attachmentFilter) {
        setAttachmentFilter(null);
      }
    },
    [attachmentFilter],
  );

  const handleChannelPress = useCallback(
    (match: ChannelMatch) => {
      navigateToChat(router, match.channelId, match.type);
    },
    [router],
  );

  const handleMessagePress = useCallback(
    (result: MessageSearchResult) => {
      navigateToChat(
        router,
        result.channelId,
        result.channelType,
        result.messageId,
      );
    },
    [router],
  );

  const sections = useMemo(() => {
    if (isSearching) return [];

    const result: { title: string; data: unknown[] }[] = [];

    if (channelMatches.length > 0) {
      result.push({ title: "Chats", data: channelMatches });
    }

    if (messageResults.length > 0) {
      result.push({ title: "Messages", data: messageResults });
    }

    return result;
  }, [channelMatches, messageResults, isSearching]);

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isLoadingMore) {
      loadMore();
    }
  }, [hasNextPage, isLoadingMore, loadMore]);

  const renderFooter = useCallback(() => {
    if (!isLoadingMore) return null;
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="small" color={themeColors.blue.medium} />
      </View>
    );
  }, [isLoadingMore]);

  const renderItem = useCallback(
    ({ item, section }: { item: unknown; section: { title: string } }) => {
      if (section.title === "Chats") {
        const match = item as ChannelMatch;
        const data = transformChannel(match.channel, userId);
        const avatarProps = getAvatarPropsFromChannelData(data);

        return (
          <ChatListItem
            channelName={match.channelName}
            type={match.type}
            memberNames={data.memberNames}
            otherMember={avatarProps.otherMember}
            groupMembers={avatarProps.groupMembers}
            department={avatarProps.department}
            lastMessage={data.lastMessage}
            lastMessageSender={data.lastMessageSender}
            lastMessageAt={data.lastMessageAt}
            isLastMessageMine={data.isLastMessageMine}
            unreadCount={data.unreadCount}
            onPress={() => handleChannelPress(match)}
          />
        );
      }

      if (section.title === "Messages") {
        const msgResult = item as MessageSearchResult;
        return (
          <SearchResultItem
            result={msgResult}
            searchQuery={query}
            onPress={handleMessagePress}
            avatarProps={getAvatarPropsForMessageResult(
              msgResult,
              client,
              userId,
            )}
          />
        );
      }

      return null;
    },
    [client, userId, query, handleChannelPress, handleMessagePress],
  );

  const renderSectionHeader = useCallback(
    ({ section }: { section: { title: string } }) => (
      <View
        style={[
          styles.sectionHeader,
          {
            backgroundColor: themeColors.ui.background,
            borderBottomColor: themeColors.ui.border,
          },
        ]}
      >
        <Text
          style={[styles.sectionTitle, { color: themeColors.ui.textSecondary }]}
        >
          {section.title}
        </Text>
      </View>
    ),
    [
      themeColors.ui.background,
      themeColors.ui.border,
      themeColors.ui.textSecondary,
    ],
  );

  const hasQuery = query.trim().length >= 1;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: themeColors.ui.background, paddingTop: insets.top },
      ]}
    >
      <View
        style={[
          styles.header,
          {
            backgroundColor: themeColors.ui.background,
            borderBottomColor: themeColors.ui.border,
          },
        ]}
      >
        <View style={styles.searchRow}>
          <Pressable
            onPress={handleCancel}
            style={styles.backButton}
            hitSlop={8}
          >
            <Feather
              name="chevron-left"
              size={32}
              color={themeColors.ui.text}
            />
          </Pressable>
          <SearchInput
            ref={inputRef}
            value={query}
            onChangeText={handleTextChange}
            onClear={() => setAttachmentFilter(null)}
            placeholder="Search messages"
            returnKeyType="search"
          />
        </View>
        <ChatSearchFilterPills
          selected={attachmentFilter}
          onSelect={handleFilterChange}
        />
      </View>

      {attachmentFilter ? (
        <AttachmentSearchResults
          results={attachmentResults}
          filterType={attachmentFilter}
          isSearching={isSearchingAttachments}
          hasSearched={hasSearchedAttachments}
          isLoadingMore={isLoadingMoreAttachments}
          hasNextPage={hasNextAttachmentPage}
          loadMore={loadMoreAttachments}
          bottomInset={insets.bottom}
        />
      ) : hasQuery ? (
        isSearching ? (
          <View style={styles.centered}>
            <ActivityIndicator size="small" color={themeColors.blue.medium} />
          </View>
        ) : sections.length > 0 ? (
          <SectionList
            sections={sections}
            keyExtractor={(item) => {
              const msg = item as MessageSearchResult;
              if (msg.messageId) return msg.messageId;
              const ch = item as ChannelMatch;
              if (ch.channelId) return ch.channelId;
              return "";
            }}
            renderItem={renderItem}
            renderSectionHeader={renderSectionHeader}
            ListFooterComponent={renderFooter}
            onEndReached={handleEndReached}
            onEndReachedThreshold={0.3}
            keyboardDismissMode="on-drag"
            stickySectionHeadersEnabled={false}
            contentContainerStyle={[
              styles.listContent,
              { paddingBottom: insets.bottom + 60 },
            ]}
            ItemSeparatorComponent={Separator}
          />
        ) : hasSearchedMessages ? (
          <View style={styles.centered}>
            <Text
              style={[
                styles.emptyText,
                { color: themeColors.ui.textSecondary },
              ]}
            >
              No results found
            </Text>
          </View>
        ) : null
      ) : (
        <View style={styles.emptyState}>
          <Feather name="search" size={48} color={themeColors.ui.textMuted} />
          <Text
            style={[
              styles.emptyStateText,
              { color: themeColors.ui.textSecondary },
            ]}
          >
            Search for messages, people, or channels
          </Text>
        </View>
      )}
    </View>
  );
}

function Separator() {
  const themeColors = useThemeColors();
  return (
    <View
      style={[styles.separator, { backgroundColor: themeColors.ui.border }]}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  backButton: {
    paddingVertical: 4,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  listContent: {
    flexGrow: 1,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 64,
  },
  centered: {
    paddingVertical: 24,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
  },
  emptyState: {
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    paddingTop: 100,
    paddingBottom: 100,
  },
  emptyStateText: {
    fontSize: 15,
    textAlign: "center",
  },
});
