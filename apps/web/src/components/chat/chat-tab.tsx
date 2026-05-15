"use client";

import { Spinner } from "@/components/ui/spinner";
import {
  useHasIncidentAccess,
  useHasPermission,
} from "@/hooks/use-auth-access";
import { useChatProvider } from "@/lib/providers/chat-provider";
import { useAuthStore } from "@/lib/stores";
import type {
  ChatChannelType,
  MessageSearchResult,
  MessageWithCustomData,
} from "@/types/stream-chat";
import { ALL_CHANNEL_TYPES } from "@/types/stream-chat";
import {
  List,
  Megaphone,
  MessageCircle,
  MessageSquare,
  Search,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FaBullhorn } from "react-icons/fa";
import type {
  ChannelFilters,
  Channel as ChannelType,
  Event,
} from "stream-chat";
import {
  Channel,
  ChannelList,
  InfiniteScroll,
  MessageInput,
  MessageList,
  Thread,
  Window,
  useChannelActionContext,
  useChannelStateContext,
  useChatContext,
} from "stream-chat-react";
import { ChatFilterTabs, type ChatFilterType } from "./chat-filter-tabs";
import { ChatTabSuggestionList } from "./chat-tab-suggestion-list";
import "./chat-width.css";
import { CustomChannelHeader } from "./custom-channel-header";
import { CustomChannelPreview } from "./custom-channel-preview";
import { CustomMessage } from "./custom-message";
import { CustomMessageAvatar } from "./custom-message-avatar";
import {
  CustomMessageInput,
  type UpdateModeHandle,
} from "./custom-message-input";
import { useChannelSearch } from "./hooks/use-channel-search";
import { useChatChannels } from "./hooks/use-chat-channels";
import { useMessageSearch } from "./hooks/use-message-search";
import { MessageSearchResultItem } from "./message-search-result";
import { NewChatDialog } from "./new-chat-dialog";
import { UnifiedSystemMessage } from "./unified-system-message";
import { isChannelSoftDeleted } from "./utils/channel-filters";

const MIN_SEARCH_LENGTH = 2;

interface ChatTabProps {
  newChatDialogOpen?: boolean;
  onNewChatDialogChange?: (open: boolean) => void;
  unreadOnly?: boolean;
  onHasUnreadChange?: (hasUnread: boolean) => void;
}

export function ChatTab(props: ChatTabProps = {}) {
  const { user } = useAuthStore();
  const { isConnected } = useChatProvider();

  if (!user || !isConnected) {
    return (
      <div className="flex items-center justify-center h-full w-full bg-surface">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  return <ChatTabInner {...props} />;
}

function ChatTabInner({
  newChatDialogOpen: externalDialogOpen,
  onNewChatDialogChange,
  unreadOnly = false,
  onHasUnreadChange,
}: ChatTabProps) {
  const { client, setActiveChannel, channel: activeChannel } = useChatContext();
  const { user } = useAuthStore();
  const hasIncidentAccess = useHasIncidentAccess();
  const [activeFilter, setActiveFilter] = useState<ChatFilterType>("all");
  const [internalDialogOpen, setInternalDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [targetMessageId, setTargetMessageId] = useState<string | null>(null);
  const [showUpdatesOnly, setShowUpdatesOnly] = useState(false);
  const [showMessagesOnly, setShowMessagesOnly] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const prevActiveChannelIdRef = useRef<string | undefined>(undefined);

  if (activeChannel?.id !== prevActiveChannelIdRef.current) {
    prevActiveChannelIdRef.current = activeChannel?.id;
    if (showUpdatesOnly) setShowUpdatesOnly(false);
    if (showMessagesOnly) setShowMessagesOnly(false);
  }

  const { unreadByType } = useChatChannels(client, user?.id);
  const {
    results: messageResults,
    isSearching: isSearchingMessages,
    isLoadingMore,
    hasSearched: hasSearchedMessages,
    hasNextPage,
    loadMore,
  } = useMessageSearch(client, user?.id, searchQuery);
  const { channels: channelResults, isSearching: isSearchingChannels } =
    useChannelSearch(client, user?.id, searchQuery);
  const isSearching = isSearchingMessages || isSearchingChannels;
  useEffect(() => {
    onHasUnreadChange?.(unreadByType.all);
  }, [unreadByType.all, onHasUnreadChange]);

  const newChatDialogOpen = externalDialogOpen ?? internalDialogOpen;
  const setNewChatDialogOpen = onNewChatDialogChange ?? setInternalDialogOpen;

  const isSearchActive = searchQuery.trim().length >= MIN_SEARCH_LENGTH;

  const handleSearchScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      if (!hasNextPage || isLoadingMore) return;
      const target = e.currentTarget;
      if (target.scrollHeight - target.scrollTop - target.clientHeight < 200) {
        loadMore();
      }
    },
    [hasNextPage, isLoadingMore, loadMore],
  );

  const filters = useMemo(() => {
    if (!user) return {};

    const base: Record<string, unknown> = {
      members: { $in: [user.id] },
    };

    if (activeFilter === "all") {
      base.type = { $in: ALL_CHANNEL_TYPES };
      base.$or = [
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
      ];
    } else if (activeFilter === "group") {
      base.type = { $in: ["group", "department"] };
      base.$or = [
        { type: "group", last_message_at: { $exists: true } },
        { type: "department" },
      ];
    } else if (activeFilter === "pins") {
      base.type = "pin";
      base.last_message_at = { $exists: true };
      base.hasUserMessages = true;
    } else if (activeFilter === "incidents") {
      base.type = "incident";
      base.last_message_at = { $exists: true };
      base.hasUserMessages = true;
    } else if (activeFilter === "direct") {
      base.type = "direct";
      base.last_message_at = { $exists: true };
    }

    return base as ChannelFilters;
  }, [user, activeFilter]);

  const handleMessageNew = useCallback(
    (
      setChannels: React.Dispatch<React.SetStateAction<ChannelType[]>>,
      event: Event,
    ) => {
      if (event.message?.silent || event.message?.type === "system") return;

      setChannels((channels) => {
        const channelInList = channels.some((c) => c.cid === event.cid);
        if (!channelInList && event.channel_type && client) {
          const channel = client.channel(event.channel_type, event.channel_id);
          return [channel, ...channels];
        }

        const index = channels.findIndex((c) => c.cid === event.cid);
        if (index <= 0) return channels;

        const channel = channels[index];
        return [channel, ...channels.filter((c) => c.cid !== event.cid)];
      });
    },
    [client],
  );

  const handleChannelSearchResult = useCallback(
    (channel: ChannelType) => {
      setActiveChannel(channel);
      setSearchQuery("");
    },
    [setActiveChannel],
  );

  const handleMessageSearchResult = useCallback(
    async (result: MessageSearchResult) => {
      const cid = `${result.channelType}:${result.channelId}`;
      let channel = client?.activeChannels[cid];
      if (!channel && client) {
        channel = client.channel(result.channelType, result.channelId);
        await channel.watch();
      }
      if (channel) {
        setActiveChannel(channel);
        setTargetMessageId(result.messageId);
      }
      setSearchQuery("");
    },
    [client, setActiveChannel],
  );

  const clearSearch = useCallback(() => {
    setSearchQuery("");
    searchInputRef.current?.focus();
  }, []);

  const sort = {
    last_message_at: -1 as const,
  };

  const options = {
    state: false,
    presence: false,
    limit: 30,
  };

  return (
    <div className="flex flex-col h-full w-full">
      <NewChatDialog
        open={newChatDialogOpen}
        onOpenChange={setNewChatDialogOpen}
        client={client}
      />
      <div className="flex h-full w-full overflow-hidden">
        <div className="w-96 border-r flex flex-col bg-surface shrink-0">
          <div className="shrink-0">
            <ChatFilterTabs
              selectedFilter={activeFilter}
              onFilterChange={setActiveFilter}
              unreadByType={unreadByType}
              hasIncidentAccess={hasIncidentAccess}
            />
          </div>

          <div className="shrink-0 px-3 pb-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search messages..."
                className="w-full pl-9 pr-8 py-2 text-sm border border-border rounded-lg bg-muted/50 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={clearSearch}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-muted transition-colors"
                >
                  <X className="h-4 w-4 text-muted-foreground/70" />
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-hidden relative">
            <div className={isSearchActive ? "hidden" : "h-full"}>
              <ChannelList
                filters={filters}
                sort={sort}
                options={options}
                onMessageNewHandler={handleMessageNew}
                Preview={CustomChannelPreview}
                Paginator={InfiniteScroll}
                channelRenderFilterFn={(channels: ChannelType[]) => {
                  let filtered = channels.filter(
                    (c) => !isChannelSoftDeleted(c),
                  );

                  if (unreadOnly) {
                    filtered = filtered.filter(
                      (c) => (c.countUnread() || 0) > 0,
                    );
                  }

                  return filtered;
                }}
              />
            </div>

            {isSearchActive && (
              <div
                className="absolute inset-0 bg-surface overflow-y-auto z-10"
                onScroll={handleSearchScroll}
              >
                {isSearching ? (
                  <div className="flex items-center justify-center py-8">
                    <Spinner className="h-5 w-5" />
                  </div>
                ) : channelResults.length === 0 &&
                  messageResults.length === 0 &&
                  hasSearchedMessages ? (
                  <div className="px-4 py-12 text-center">
                    <Search className="h-8 w-8 text-muted-foreground/70 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">
                      No results found for &quot;{searchQuery}&quot;
                    </p>
                  </div>
                ) : (
                  <>
                    {channelResults.length > 0 && (
                      <div>
                        <div className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider bg-muted/50 border-b">
                          Chats
                        </div>
                        {channelResults.map((channel) => (
                          <CustomChannelPreview
                            key={channel.cid}
                            channel={channel}
                            setActiveChannel={() =>
                              handleChannelSearchResult(channel)
                            }
                            activeChannel={undefined}
                            unread={0}
                          />
                        ))}
                      </div>
                    )}

                    {messageResults.length > 0 && (
                      <div>
                        <div className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider bg-muted/50 border-b">
                          Messages
                        </div>
                        {messageResults.map((result) => {
                          const cid = `${result.channelType}:${result.channelId}`;
                          const resolvedChannel = client?.activeChannels[cid];
                          return (
                            <MessageSearchResultItem
                              key={result.messageId}
                              result={result}
                              searchQuery={searchQuery}
                              onClick={handleMessageSearchResult}
                              channel={resolvedChannel}
                              userId={user?.id}
                            />
                          );
                        })}
                      </div>
                    )}

                    {isLoadingMore && (
                      <div className="flex items-center justify-center py-4">
                        <Spinner className="h-4 w-4" />
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 flex bg-surface min-w-0">
          <Channel
            Avatar={CustomMessageAvatar}
            MessageSystem={
              showUpdatesOnly || showMessagesOnly
                ? () => null
                : UnifiedSystemMessage
            }
            AutocompleteSuggestionList={ChatTabSuggestionList}
            EmptyStateIndicator={() => (
              <div className="flex items-center justify-center h-full w-full">
                <div className="text-center">
                  <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                    <MessageSquare className="h-8 w-8 text-muted-foreground/70" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    Select a conversation
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Choose a channel from the list to start messaging
                  </p>
                </div>
              </div>
            )}
          >
            <Window>
              <CustomChannelHeader />
              <ChatTabMessageArea
                targetMessageId={targetMessageId}
                onMessageJumped={() => setTargetMessageId(null)}
                showUpdatesOnly={showUpdatesOnly}
                onShowUpdatesOnlyChange={setShowUpdatesOnly}
                showMessagesOnly={showMessagesOnly}
                onShowMessagesOnlyChange={setShowMessagesOnly}
              />
            </Window>
            <Thread />
          </Channel>
        </div>
      </div>
    </div>
  );
}

interface ChatTabMessageAreaProps {
  targetMessageId: string | null;
  onMessageJumped: () => void;
  showUpdatesOnly: boolean;
  onShowUpdatesOnlyChange: (value: boolean) => void;
  showMessagesOnly: boolean;
  onShowMessagesOnlyChange: (value: boolean) => void;
}

function ChatTabMessageArea({
  targetMessageId,
  onMessageJumped,
  showUpdatesOnly,
  onShowUpdatesOnlyChange,
  showMessagesOnly,
  onShowMessagesOnlyChange,
}: ChatTabMessageAreaProps) {
  const { channel } = useChannelStateContext();
  const { sendMessage, jumpToMessage } = useChannelActionContext();
  const { tenant } = useAuthStore();
  const isChatAdmin = useHasPermission("chat.broadcast");
  const [showLogsOnly, setShowLogsOnly] = useState(false);
  const [updateCount, setUpdateCount] = useState(0);
  const updateModeRef = useRef<UpdateModeHandle | null>(null);
  const prevChannelIdRef = useRef<string | undefined>(undefined);

  const isBroadcast = channel?.type === "broadcast";
  const channelType = channel?.type as ChatChannelType;
  const isPinOrIncident = channelType === "pin" || channelType === "incident";

  if (channel?.id !== prevChannelIdRef.current) {
    prevChannelIdRef.current = channel?.id;
    if (showLogsOnly) setShowLogsOnly(false);
  }

  useEffect(() => {
    if (!targetMessageId) return;
    jumpToMessage(targetMessageId).then(() => {
      onMessageJumped();
    });
  }, [targetMessageId, jumpToMessage, onMessageJumped]);

  const countUpdates = useCallback(() => {
    if (!channel) return 0;
    return channel.state.messages.filter(
      (msg) => (msg as unknown as MessageWithCustomData).isUpdate === true,
    ).length;
  }, [channel]);

  useEffect(() => {
    if (!channel) return;

    const refreshCount = () => setUpdateCount(countUpdates());
    refreshCount();

    channel.on("message.new", refreshCount);
    channel.on("message.deleted", refreshCount);
    channel.on("message.updated", refreshCount);

    return () => {
      channel.off("message.new", refreshCount);
      channel.off("message.deleted", refreshCount);
      channel.off("message.updated", refreshCount);
    };
  }, [channel, countUpdates]);

  const handleToggleLogsFilter = useCallback(() => {
    setShowLogsOnly((prev) => {
      if (!prev) {
        onShowUpdatesOnlyChange(false);
        onShowMessagesOnlyChange(false);
      }
      return !prev;
    });
  }, [onShowUpdatesOnlyChange, onShowMessagesOnlyChange]);

  const handleToggleUpdatesFilter = useCallback(() => {
    const next = !showUpdatesOnly;
    onShowUpdatesOnlyChange(next);
    if (next) {
      setShowLogsOnly(false);
      onShowMessagesOnlyChange(false);
    }
  }, [showUpdatesOnly, onShowUpdatesOnlyChange, onShowMessagesOnlyChange]);

  const handleToggleMessagesFilter = useCallback(() => {
    const next = !showMessagesOnly;
    onShowMessagesOnlyChange(next);
    if (next) {
      setShowLogsOnly(false);
      onShowUpdatesOnlyChange(false);
    }
  }, [showMessagesOnly, onShowMessagesOnlyChange, onShowUpdatesOnlyChange]);

  const FilteredMessage = useMemo(() => {
    return function WrappedMessage() {
      return (
        <CustomMessage
          showLogsOnly={showLogsOnly}
          showUpdatesOnly={showUpdatesOnly}
          showMessagesOnly={showMessagesOnly}
        />
      );
    };
  }, [showLogsOnly, showUpdatesOnly, showMessagesOnly]);

  const overrideSubmitHandler = useCallback(
    async (params: {
      cid: string;
      localMessage: unknown;
      message: Record<string, unknown>;
      sendOptions: Record<string, unknown>;
    }) => {
      const isUpdate = updateModeRef.current?.isUpdateMode ?? false;

      await sendMessage({
        localMessage: params.localMessage,
        message: {
          ...params.message,
          tenantId: tenant?.id,
          ...(isBroadcast && { type: "system" }),
          ...(isUpdate && { isUpdate: true }),
        },
        options: params.sendOptions,
      } as Parameters<typeof sendMessage>[0]);

      if (
        isPinOrIncident &&
        (channel.data as Record<string, unknown>)?.hasUserMessages !== true
      ) {
        (
          channel.updatePartial as (update: {
            set: Record<string, unknown>;
          }) => Promise<unknown>
        )({ set: { hasUserMessages: true } }).catch(() => {});
      }

      if (isUpdate) {
        updateModeRef.current?.reset();
      }
    },
    [sendMessage, isBroadcast, tenant?.id, channel, isPinOrIncident],
  );

  return (
    <>
      {!isBroadcast && (
        <div className="flex items-center justify-end gap-2 px-3 py-1.5 border-b bg-surface">
          {isPinOrIncident && (
            <>
              <button
                onClick={handleToggleMessagesFilter}
                className={`w-8 h-8 rounded-full flex items-center justify-center border transition-colors ${
                  showMessagesOnly
                    ? "bg-blue-600 border-blue-600"
                    : "bg-blue-500/10 border-blue-500/30 hover:bg-blue-500/20"
                }`}
              >
                <MessageCircle
                  className={`h-4 w-4 ${
                    showMessagesOnly ? "text-white" : "text-blue-600"
                  }`}
                />
              </button>
              <button
                onClick={handleToggleUpdatesFilter}
                className={`relative w-8 h-8 rounded-full flex items-center justify-center border transition-colors ${
                  showUpdatesOnly
                    ? "bg-green-700 border-green-700"
                    : "bg-green-500/10 border-green-500/30 hover:bg-green-500/20"
                }`}
              >
                <FaBullhorn
                  className={`h-4 w-4 ${
                    showUpdatesOnly ? "text-white" : "text-green-700"
                  }`}
                />
                {updateCount > 0 && (
                  <span
                    className={`absolute -top-1 -right-1 min-w-4 h-4 rounded-full text-[9px] font-bold flex items-center justify-center px-0.5 ${
                      showUpdatesOnly
                        ? "bg-white text-green-700"
                        : "bg-green-700 text-white"
                    }`}
                  >
                    {updateCount > 99 ? "99+" : updateCount}
                  </span>
                )}
              </button>
            </>
          )}
          <button
            onClick={handleToggleLogsFilter}
            className={`w-8 h-8 rounded-full flex items-center justify-center border transition-colors ${
              showLogsOnly
                ? "bg-blue-600 border-blue-600"
                : "bg-muted/50 border-border hover:bg-muted"
            }`}
          >
            <List
              className={`h-4 w-4 ${
                showLogsOnly ? "text-white" : "text-foreground"
              }`}
            />
          </button>
        </div>
      )}
      <MessageList Message={FilteredMessage} />
      {isBroadcast && !isChatAdmin ? (
        <div className="flex items-center justify-center gap-2 px-4 py-3 border-t bg-muted/50 text-sm text-muted-foreground">
          <Megaphone className="h-4 w-4" />
          Only admins can post in this channel
        </div>
      ) : isPinOrIncident ? (
        <CustomMessageInput
          updateModeRef={updateModeRef}
          overrideSubmitHandler={overrideSubmitHandler}
        />
      ) : (
        <MessageInput focus overrideSubmitHandler={overrideSubmitHandler} />
      )}
    </>
  );
}
