import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import type { SwipeableMethods } from "react-native-gesture-handler/ReanimatedSwipeable";
import { toast } from "sonner-native";
import { useChatContext } from "src/contexts/ChatContext";
import {
  ALL_CHANNEL_TYPES,
  ChatFilterTabs,
  ChatListHeader,
  ChatMenu,
  ConnectionError,
  EmptyChatState,
  LoadingState,
  useChatChannels,
  type ChatFilterType,
} from "src/features/chat";
import ChannelPreviewItem from "src/features/chat/components/ChannelPreviewItem";
import { isChannelSoftDeleted } from "src/features/chat/utils/channelUtils";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import { useIsIncidentsTeamMember } from "src/stores";
import type {
  Channel,
  ChannelFilters,
  ChannelOptions,
  ChannelSort,
  Event,
} from "stream-chat";
import { ChannelList } from "stream-chat-expo";

const SimpleSkeleton = () => {
  const colors = useThemeColors();
  return (
    <View style={skeletonStyles.row}>
      <View
        style={[skeletonStyles.avatar, { backgroundColor: colors.gray.light }]}
      />
      <View style={skeletonStyles.lines}>
        <View
          style={[
            skeletonStyles.lineShort,
            { backgroundColor: colors.gray.light },
          ]}
        />
        <View
          style={[
            skeletonStyles.lineLong,
            { backgroundColor: colors.gray.light },
          ]}
        />
      </View>
    </View>
  );
};

const SimpleLoadingIndicator = () => {
  const colors = useThemeColors();
  return (
    <View style={skeletonStyles.container}>
      <ActivityIndicator size="large" color={colors.blue.medium} />
    </View>
  );
};

const skeletonStyles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  lines: {
    flex: 1,
    marginLeft: 12,
    gap: 8,
  },
  lineShort: {
    width: "40%",
    height: 12,
    borderRadius: 6,
  },
  lineLong: {
    width: "70%",
    height: 10,
    borderRadius: 5,
  },
});

const FILTER_TO_CHANNEL_TYPE: Record<ChatFilterType, string | undefined> = {
  all: undefined,
  direct: "direct",
  group: "group",
  pins: "pin",
  incidents: "incident",
};

export default function ChatListScreen() {
  const themeColors = useThemeColors();
  const router = useRouter();
  const navigation = useNavigation();
  const {
    client,
    isConnected,
    isConnecting,
    connectionError,
    retryConnection,
  } = useChatContext();
  const isIncidentsTeamMember = useIsIncidentsTeamMember();
  const [activeFilter, setActiveFilter] = useState<ChatFilterType>("all");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const openSwipeableRef = useRef<SwipeableMethods | null>(null);

  const { markAllAsRead, unreadByType } = useChatChannels();

  const filters: ChannelFilters = useMemo(() => {
    const userId = client?.userID || "";
    const memberFilter = { members: { $in: [userId] } };

    if (activeFilter === "all") {
      return {
        type: { $in: ALL_CHANNEL_TYPES },
        ...memberFilter,
        $or: [
          {
            type: { $in: ["direct", "group"] },
            last_message_at: { $exists: true },
          },
          {
            type: { $in: ["pin", "incident"] },
            last_message_at: { $exists: true },
            hasUserMessages: true,
          },
          { type: { $in: ["department", "broadcast"] } },
        ],
      } as unknown as ChannelFilters;
    }

    if (activeFilter === "group") {
      return {
        type: { $in: ["group", "department"] },
        ...memberFilter,
      } as unknown as ChannelFilters;
    }

    if (activeFilter === "pins") {
      return {
        type: "pin",
        ...memberFilter,
        last_message_at: { $exists: true },
        hasUserMessages: true,
      } as unknown as ChannelFilters;
    }

    if (activeFilter === "incidents") {
      return {
        type: "incident",
        ...memberFilter,
        last_message_at: { $exists: true },
        hasUserMessages: true,
      } as unknown as ChannelFilters;
    }

    const channelType = FILTER_TO_CHANNEL_TYPE[activeFilter];
    if (channelType) {
      return {
        type: channelType,
        ...memberFilter,
        last_message_at: { $exists: true },
      } as unknown as ChannelFilters;
    }

    return {
      ...memberFilter,
      last_message_at: { $exists: true },
    } as ChannelFilters;
  }, [client?.userID, activeFilter]);

  const sort: ChannelSort = useMemo(() => [{ last_message_at: -1 }], []);

  const options: ChannelOptions = useMemo(
    () => ({
      state: false,
      presence: false,
      limit: 30,
    }),
    [],
  );

  const handleOpenNewChat = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    mixpanel.track("New Chat Screen Opened");
    router.push("/(protected)/new-chat");
  }, [router]);

  const handleOpenArchived = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    mixpanel.track("Archived Chats Screen Opened");
    router.push("/(protected)/(tabs)/chat/archived-chats");
  }, [router]);

  const handleMarkAllAsRead = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    mixpanel.track("All Chats Marked As Read");

    try {
      await markAllAsRead();
      toast.success("All chats marked as read");
    } catch {
      toast.error("Failed to mark all as read");
    }
  }, [markAllAsRead]);

  const handleSearchPress = useCallback(() => {
    router.push("/(protected)/(tabs)/chat/chat-search");
  }, [router]);

  const handleFilterChange = useCallback((filter: ChatFilterType) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveFilter(filter);
  }, []);

  const handleUnreadToggle = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setUnreadOnly((prev) => !prev);
  }, []);

  const channelRenderFilterFn = useCallback(
    (channels: Channel[]) => {
      let filtered = channels.filter(
        (channel) => !isChannelSoftDeleted(channel),
      );

      if (unreadOnly) {
        filtered = filtered.filter(
          (channel) => (channel.countUnread() || 0) > 0,
        );
      }

      return filtered;
    },
    [unreadOnly],
  );

  const setOpenSwipeableRef = useCallback((ref: SwipeableMethods | null) => {
    if (openSwipeableRef.current && openSwipeableRef.current !== ref) {
      openSwipeableRef.current.close();
    }
    openSwipeableRef.current = ref;
  }, []);

  const PreviewComponent = useCallback(
    (props: React.ComponentProps<typeof ChannelPreviewItem>) => (
      <ChannelPreviewItem
        {...props}
        setOpenSwipeableRef={setOpenSwipeableRef}
      />
    ),
    [setOpenSwipeableRef],
  );

  const EmptyComponent = useCallback(() => {
    return <EmptyChatState filterType={activeFilter} isSearching={false} />;
  }, [activeFilter]);

  const handleNewMessage = useCallback(
    (
      lockOrder: boolean,
      setChannels: React.Dispatch<React.SetStateAction<Channel[]>>,
      event: Event,
    ) => {
      if (event.message?.silent) return;
      const isBroadcast = event.channel_type === "broadcast";
      if (event.message?.type === "system" && !isBroadcast) return;

      if (lockOrder) return;

      setChannels((channels) => {
        const cid = event.cid;
        if (!cid) return channels;

        const index = channels.findIndex((c) => c.cid === cid);

        if (index < 0) {
          if (!client || !event.channel_type || !event.channel_id)
            return channels;
          const newChannel = client.channel(
            event.channel_type,
            event.channel_id,
          );
          return [newChannel, ...channels];
        }

        const target = channels[index];
        if (index === 0) return channels;

        return [target, ...channels.filter((c) => c.cid !== cid)];
      });
    },
    [client],
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <ChatMenu
          onMarkAllAsRead={handleMarkAllAsRead}
          markAllAsReadDisabled={!unreadByType.all}
          onArchivedPress={handleOpenArchived}
          onUnreadToggle={handleUnreadToggle}
          unreadOnly={unreadOnly}
          trigger={
            <Pressable
              style={[
                styles.menuTrigger,
                { backgroundColor: themeColors.ui.card },
              ]}
            >
              <Feather
                name="more-horizontal"
                size={22}
                color={themeColors.ui.textSecondary}
              />
            </Pressable>
          }
        />
      ),
      headerRight: () => (
        <TouchableOpacity
          onPress={handleOpenNewChat}
          style={[
            styles.createButton,
            { backgroundColor: themeColors.blue.medium },
          ]}
          activeOpacity={0.7}
        >
          <Feather name="plus" size={22} color="white" />
        </TouchableOpacity>
      ),
    });
  }, [
    navigation,
    handleMarkAllAsRead,
    unreadByType.all,
    handleOpenArchived,
    handleUnreadToggle,
    unreadOnly,
    handleOpenNewChat,
    themeColors.ui.card,
    themeColors.ui.textSecondary,
  ]);

  const listHeaderComponent = useMemo(
    () => (
      <ChatListHeader
        onSearchPress={handleSearchPress}
        filterTabs={
          <ChatFilterTabs
            selectedFilter={activeFilter}
            onFilterChange={handleFilterChange}
            unreadByType={unreadByType}
            hasIncidentAccess={isIncidentsTeamMember}
          />
        }
      />
    ),
    [
      activeFilter,
      handleFilterChange,
      handleSearchPress,
      unreadByType,
      isIncidentsTeamMember,
    ],
  );

  if (connectionError) {
    return <ConnectionError onRetry={retryConnection} />;
  }

  if (!client || !isConnected || isConnecting) {
    return (
      <LoadingState
        message={isConnecting ? "Connecting to chat..." : "Loading..."}
      />
    );
  }

  return (
    <ChannelList
      filters={filters}
      sort={sort}
      options={options}
      onNewMessage={handleNewMessage}
      Preview={PreviewComponent}
      EmptyStateIndicator={EmptyComponent}
      Skeleton={SimpleSkeleton}
      LoadingIndicator={SimpleLoadingIndicator}
      channelRenderFilterFn={channelRenderFilterFn}
      additionalFlatListProps={{
        ListHeaderComponent: listHeaderComponent,
        contentInsetAdjustmentBehavior: "automatic",
        style: { backgroundColor: themeColors.ui.background },
        contentContainerStyle: [
          styles.listContent,
          { backgroundColor: themeColors.ui.background },
        ],
        showsVerticalScrollIndicator: false,
        keyboardDismissMode: "on-drag" as const,
        onRefresh: undefined,
        refreshing: undefined,
        refreshControl: undefined,
      }}
      loadMoreThreshold={0.3}
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingBottom: 20,
  },
  menuTrigger: {
    borderRadius: 20,
    padding: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  createButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
});
