"use client";

import {
  ChatParticipantsHeader,
  type HeaderMember,
} from "@/components/chat/chat-participants-header";
import "@/components/chat/chat-width.css";
import { CustomMessage } from "@/components/chat/custom-message";
import { CustomMessageAvatar } from "@/components/chat/custom-message-avatar";
import {
  CustomMessageInput,
  type UpdateModeHandle,
} from "@/components/chat/custom-message-input";
import { EntityMentionSuggestionList } from "@/components/chat/entity-mention-suggestion-list";
import { Spinner } from "@/components/ui/spinner";
import { useTenant } from "@/lib/stores/auth-store";
import type { MessageWithCustomData } from "@/types/stream-chat";
import { List, Lock, MessageCircle, MessageSquare } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FaBullhorn } from "react-icons/fa";
import type { Channel as ChannelType } from "stream-chat";
import type {
  EventComponentProps,
  SuggestionListProps,
} from "stream-chat-react";
import {
  Channel,
  MessageList,
  Window,
  useChannelActionContext,
  useChatContext,
} from "stream-chat-react";

function mapToHeaderMembers(
  memberValues: Array<{
    user_id?: string;
    user?: { name?: string; image?: string; online?: boolean };
  }>,
  excludeUserId: string | undefined,
): HeaderMember[] {
  return memberValues
    .filter((m) => m.user_id !== excludeUserId)
    .map((m) => ({
      name: m.user?.name || "",
      image: m.user?.image,
    }));
}

interface EntityChatTabProps {
  entityId: string;
  entityType: "pin" | "incident";
  MessageSystem?: React.ComponentType<EventComponentProps>;
  followers?: Array<{ id: string }>;
  updateFollowers?: (params: Record<string, unknown>) => Promise<unknown>;
}

export function EntityChatTab({
  entityId,
  entityType,
  MessageSystem,
  followers,
  updateFollowers,
}: EntityChatTabProps) {
  const { client } = useChatContext();
  const [channel, setChannel] = useState<ChannelType | null>(null);
  const [isLoadingChannel, setIsLoadingChannel] = useState(false);
  const [channelError, setChannelError] = useState<string | null>(null);
  const [isAccessRestricted, setIsAccessRestricted] = useState(false);
  const [reinitKey, setReinitKey] = useState(0);
  const [memberCount, setMemberCount] = useState(0);
  const [headerMembers, setHeaderMembers] = useState<HeaderMember[]>([]);
  const [showLogsOnly, setShowLogsOnly] = useState(false);
  const [showUpdatesOnly, setShowUpdatesOnly] = useState(false);
  const [showMessagesOnly, setShowMessagesOnly] = useState(false);
  const [updateCount, setUpdateCount] = useState(0);
  const updateModeRef = useRef<UpdateModeHandle | null>(null);
  const [channelMemberIds, setChannelMemberIds] = useState<Set<string>>(
    new Set(),
  );

  const channelRef = useRef<ChannelType | null>(null);

  const initializeChannel = useCallback(async () => {
    if (!client || !entityId) return;

    try {
      setIsLoadingChannel(true);
      setChannelError(null);

      const streamChannel = client.channel(entityType, entityId);
      await streamChannel.watch();
      channelRef.current = streamChannel;
      setChannel(streamChannel);

      const members = streamChannel.state.members || {};
      const memberValues = Object.values(members);
      setChannelMemberIds(
        new Set(memberValues.map((m) => m.user_id).filter(Boolean) as string[]),
      );
      setMemberCount(memberValues.length);
      setHeaderMembers(mapToHeaderMembers(memberValues, client.userID));
    } catch (error) {
      const err = error as {
        status?: number;
        response?: { status?: number; data?: { message?: string } };
      };
      if (err?.status === 403 || err?.response?.status === 403) {
        setIsAccessRestricted(true);
        setChannelError("Access restricted");
      } else {
        console.error("Failed to initialize chat channel:", error);
        setChannelError(
          err?.response?.data?.message ||
            "Failed to load chat. Please try again.",
        );
      }
    } finally {
      setIsLoadingChannel(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reinitKey forces re-init when user is re-added to channel
  }, [client, entityId, entityType, reinitKey]);

  useEffect(() => {
    initializeChannel();
    return () => {
      channelRef.current?.stopWatching().catch(() => {});
      channelRef.current = null;
    };
  }, [initializeChannel]);

  useEffect(() => {
    if (!client || !isAccessRestricted) return;

    const channelCid = `${entityType}:${entityId}`;
    const handleAddedToChannel = (event: { channel?: { cid?: string } }) => {
      if (event.channel?.cid === channelCid) {
        setIsAccessRestricted(false);
        setChannelError(null);
        setReinitKey((k) => k + 1);
      }
    };

    client.on("notification.added_to_channel", handleAddedToChannel);

    return () => {
      client.off("notification.added_to_channel", handleAddedToChannel);
    };
  }, [client, isAccessRestricted, entityType, entityId]);

  useEffect(() => {
    if (!channel || !client) return;

    const updateMemberData = () => {
      const members = channel.state.members || {};
      const memberValues = Object.values(members);
      setChannelMemberIds(
        new Set(memberValues.map((m) => m.user_id).filter(Boolean) as string[]),
      );
      setMemberCount(memberValues.length);
      setHeaderMembers(mapToHeaderMembers(memberValues, client.userID));
    };

    const handleMemberRemoved = (event: { user?: { id?: string } }) => {
      if (event.user?.id === client.userID) {
        setChannel(null);
        setIsAccessRestricted(true);
        setChannelError("Access restricted");
        return;
      }
      updateMemberData();
    };

    channel.on("member.added", updateMemberData);
    channel.on("member.removed", handleMemberRemoved);

    return () => {
      channel.off("member.added", updateMemberData);
      channel.off("member.removed", handleMemberRemoved);
    };
  }, [channel, client]);

  const handleToggleLogsFilter = useCallback(() => {
    setShowLogsOnly((prev) => {
      if (!prev) {
        setShowUpdatesOnly(false);
        setShowMessagesOnly(false);
      }
      return !prev;
    });
  }, []);

  const handleToggleUpdatesFilter = useCallback(() => {
    setShowUpdatesOnly((prev) => {
      if (!prev) {
        setShowLogsOnly(false);
        setShowMessagesOnly(false);
      }
      return !prev;
    });
  }, []);

  const handleToggleMessagesFilter = useCallback(() => {
    setShowMessagesOnly((prev) => {
      if (!prev) {
        setShowLogsOnly(false);
        setShowUpdatesOnly(false);
      }
      return !prev;
    });
  }, []);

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

  const contextRef = useRef({
    channelMemberIds,
    entityId,
    entityType,
    followers,
    updateFollowers,
  });
  contextRef.current = {
    channelMemberIds,
    entityId,
    entityType,
    followers,
    updateFollowers,
  };

  const MentionSuggestionList = useCallback(
    (props: SuggestionListProps) => (
      <EntityMentionSuggestionList
        {...props}
        channelMemberIds={contextRef.current.channelMemberIds}
        entityId={contextRef.current.entityId}
        entityType={contextRef.current.entityType}
        followers={contextRef.current.followers}
        updateFollowers={contextRef.current.updateFollowers}
      />
    ),
    [],
  );

  if (isLoadingChannel) {
    return (
      <div className="flex items-center justify-center h-full w-full">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  if (channelError) {
    return (
      <div className="flex items-center justify-center h-full w-full bg-page">
        {isAccessRestricted ? (
          <div className="text-center p-8">
            <div className="mx-auto w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
              <Lock className="h-6 w-6 text-muted-foreground/70" />
            </div>
            <p className="text-muted-foreground text-sm">
              Follow this {entityType} to join chat
            </p>
          </div>
        ) : (
          <div className="text-center p-8">
            <div className="mx-auto w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mb-4">
              <MessageSquare className="h-6 w-6 text-red-600" />
            </div>
            <h3 className="text-lg font-semibold text-red-600 mb-2">
              Failed to Connect to Chat
            </h3>
            <p className="text-muted-foreground text-sm">{channelError}</p>
          </div>
        )}
      </div>
    );
  }

  if (!channel) {
    return (
      <div className="flex items-center justify-center h-full w-full">
        <div className="text-center p-8">
          <div className="mx-auto w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
            <MessageSquare className="h-6 w-6 text-muted-foreground/70" />
          </div>
          <p className="text-muted-foreground">Unable to load chat</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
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
        Message={FilteredMessage}
        Avatar={CustomMessageAvatar}
        AutocompleteSuggestionList={MentionSuggestionList}
        MessageSystem={
          showUpdatesOnly || showMessagesOnly
            ? () => null
            : (MessageSystem ?? undefined)
        }
      >
        <Window>
          <ChatParticipantsHeader
            channel={channel}
            members={headerMembers}
            memberCount={memberCount}
            rightElement={
              <div className="flex items-center gap-2">
                <button
                  onClick={handleToggleMessagesFilter}
                  className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors ${
                    showMessagesOnly
                      ? "bg-blue-600 border-blue-600"
                      : "bg-blue-500/10 border-blue-500/30 hover:bg-blue-500/20"
                  }`}
                >
                  <MessageCircle
                    className={`h-[18px] w-[18px] ${
                      showMessagesOnly ? "text-white" : "text-blue-600"
                    }`}
                  />
                </button>
                <button
                  onClick={handleToggleUpdatesFilter}
                  className={`relative w-9 h-9 rounded-full flex items-center justify-center border transition-colors ${
                    showUpdatesOnly
                      ? "bg-green-700 border-green-700"
                      : "bg-green-500/10 border-green-500/30 hover:bg-green-500/20"
                  }`}
                >
                  <FaBullhorn
                    className={`h-[18px] w-[18px] ${
                      showUpdatesOnly ? "text-white" : "text-green-700"
                    }`}
                  />
                  {updateCount > 0 && (
                    <span
                      className={`absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full text-[10px] font-bold flex items-center justify-center px-1 ${
                        showUpdatesOnly
                          ? "bg-white text-green-700"
                          : "bg-green-700 text-white"
                      }`}
                    >
                      {updateCount > 99 ? "99+" : updateCount}
                    </span>
                  )}
                </button>
                <button
                  onClick={handleToggleLogsFilter}
                  className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors ${
                    showLogsOnly
                      ? "bg-blue-600 border-blue-600"
                      : "bg-muted/50 border-border hover:bg-muted"
                  }`}
                >
                  <List
                    className={`h-[18px] w-[18px] ${
                      showLogsOnly ? "text-white" : "text-foreground"
                    }`}
                  />
                </button>
              </div>
            }
          />
          <MessageList />
          <ChannelMessageInput
            updateModeRef={updateModeRef}
            channel={channel}
          />
        </Window>
      </Channel>
    </div>
  );
}

function ChannelMessageInput({
  updateModeRef,
  channel,
}: {
  updateModeRef: React.MutableRefObject<UpdateModeHandle | null>;
  channel: ChannelType;
}) {
  const { sendMessage } = useChannelActionContext();
  const tenant = useTenant();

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
          ...(isUpdate && { isUpdate: true }),
        },
        options: params.sendOptions,
      } as Parameters<typeof sendMessage>[0]);

      if ((channel.data as Record<string, unknown>)?.hasUserMessages !== true) {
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
    [sendMessage, updateModeRef, tenant?.id, channel],
  );

  return (
    <CustomMessageInput
      updateModeRef={updateModeRef}
      overrideSubmitHandler={overrideSubmitHandler}
    />
  );
}
