import { useCallback, useEffect, useRef, useState } from "react";
import { useChatContext } from "src/contexts/ChatContext";
import type { Event } from "stream-chat";
import type { ChatFilterType } from "../components/ChatFilterTabs";
import type { ChatChannelType } from "../types";
import { parseCid } from "../utils/channelUtils";

const SYNC_DEBOUNCE_MS = 2000;
const EMPTY_STATE: Record<ChatFilterType, boolean> = {
  all: false,
  direct: false,
  group: false,
  pins: false,
  incidents: false,
};

export interface UseChatChannelsReturn {
  unreadByType: Record<ChatFilterType, boolean>;
  markAllAsRead: () => Promise<void>;
}

function channelTypeToFilter(type: ChatChannelType): ChatFilterType | null {
  if (type === "direct") return "direct";
  if (type === "group" || type === "department") return "group";
  if (type === "pin") return "pins";
  if (type === "incident") return "incidents";
  return null;
}

export function useChatChannels(): UseChatChannelsReturn {
  const { client, isConnected } = useChatContext();
  const [unreadByType, setUnreadByType] =
    useState<Record<ChatFilterType, boolean>>(EMPTY_STATE);
  const syncRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchUnreadCounts = useCallback(async () => {
    if (!client || !isConnected) {
      setUnreadByType(EMPTY_STATE);
      return;
    }

    try {
      const response = await client.getUnreadCount();
      const result: Record<ChatFilterType, boolean> = { ...EMPTY_STATE };

      result.all = (response.total_unread_count ?? 0) > 0;

      for (const ch of response.channels) {
        const cid = ch.channel_id;
        const type = parseCid(cid).type;
        const filter = channelTypeToFilter(type as ChatChannelType);
        if (ch.unread_count > 0 && filter) {
          result[filter] = true;
        }
      }

      setUnreadByType(result);
    } catch (error) {
      console.warn("Failed to fetch unread counts:", error);
    }
  }, [client, isConnected]);

  const scheduleSyncFetch = useCallback(() => {
    if (syncRef.current) clearTimeout(syncRef.current);
    syncRef.current = setTimeout(fetchUnreadCounts, SYNC_DEBOUNCE_MS);
  }, [fetchUnreadCounts]);

  useEffect(() => {
    fetchUnreadCounts();
  }, [fetchUnreadCounts]);

  useEffect(() => {
    return () => {
      if (syncRef.current) clearTimeout(syncRef.current);
    };
  }, []);

  useEffect(() => {
    if (!client || !isConnected) return;

    const handleEvent = (event: Event) => {
      const eventType = event.type;

      if (
        eventType === "message.new" ||
        eventType === "notification.message_new"
      ) {
        if (event.user?.id === client.userID) return;
        if (!event.channel_type) {
          scheduleSyncFetch();
          return;
        }
        const filter = channelTypeToFilter(
          event.channel_type as ChatChannelType,
        );
        if (filter) {
          setUnreadByType((prev) => ({
            ...prev,
            all: true,
            [filter]: true,
          }));
        }
        scheduleSyncFetch();
        return;
      }

      if (
        eventType === "message.read" ||
        eventType === "notification.mark_read"
      ) {
        if (event.user?.id !== client.userID) return;
        scheduleSyncFetch();
        return;
      }

      if (eventType === "notification.mark_unread") {
        scheduleSyncFetch();
        return;
      }

      if (
        eventType === "notification.added_to_channel" ||
        eventType === "notification.removed_from_channel" ||
        eventType === "channel.deleted" ||
        eventType === "channel.hidden" ||
        eventType === "channel.visible" ||
        eventType === "channel.updated" ||
        eventType === "message.deleted" ||
        eventType === "connection.recovered"
      ) {
        scheduleSyncFetch();
      }
    };

    const listener = client.on(handleEvent);

    return () => {
      listener.unsubscribe();
    };
  }, [client, isConnected, fetchUnreadCounts, scheduleSyncFetch]);

  const markReadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (markReadTimerRef.current) clearTimeout(markReadTimerRef.current);
    };
  }, []);

  const markAllAsRead = useCallback(async () => {
    if (!client) return;
    await client.markAllRead();
    setUnreadByType(EMPTY_STATE);
    if (markReadTimerRef.current) clearTimeout(markReadTimerRef.current);
    markReadTimerRef.current = setTimeout(fetchUnreadCounts, 1000);
  }, [client, fetchUnreadCounts]);

  return {
    unreadByType,
    markAllAsRead,
  };
}
