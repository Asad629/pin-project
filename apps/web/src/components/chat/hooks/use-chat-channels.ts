import type { ChatChannelType } from "@/types/stream-chat";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Event, StreamChat } from "stream-chat";
import type { ChatFilterType } from "../chat-filter-tabs";

const SYNC_DEBOUNCE_MS = 2000;
const EMPTY_STATE: Record<ChatFilterType, boolean> = {
  all: false,
  direct: false,
  group: false,
  pins: false,
  incidents: false,
};

function channelTypeToFilter(type: ChatChannelType): ChatFilterType | null {
  if (type === "direct") return "direct";
  if (type === "group" || type === "department") return "group";
  if (type === "pin") return "pins";
  if (type === "incident") return "incidents";
  return null;
}

function parseCidType(cid: string): string {
  const idx = cid.indexOf(":");
  return idx > 0 ? cid.substring(0, idx) : cid;
}

export function useChatChannels(
  client: StreamChat | null,
  userId: string | undefined,
) {
  const [unreadByType, setUnreadByType] =
    useState<Record<ChatFilterType, boolean>>(EMPTY_STATE);
  const syncRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchUnreadCounts = useCallback(async () => {
    if (!client || !userId || !client.userID) {
      setUnreadByType(EMPTY_STATE);
      return;
    }

    try {
      const response = await client.getUnreadCount();
      const result: Record<ChatFilterType, boolean> = { ...EMPTY_STATE };

      result.all = (response.total_unread_count ?? 0) > 0;

      for (const ch of response.channels) {
        const type = parseCidType(ch.channel_id);
        const filter = channelTypeToFilter(type as ChatChannelType);
        if (ch.unread_count > 0 && filter) {
          result[filter] = true;
        }
      }

      setUnreadByType(result);
    } catch (error) {
      console.error("Failed to fetch unread counts:", error);
    }
  }, [client, userId]);

  const scheduleSyncFetch = useCallback(() => {
    if (syncRef.current) clearTimeout(syncRef.current);
    syncRef.current = setTimeout(fetchUnreadCounts, SYNC_DEBOUNCE_MS);
  }, [fetchUnreadCounts]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with external Stream Chat state on mount
    fetchUnreadCounts();
  }, [fetchUnreadCounts]);

  useEffect(() => {
    return () => {
      if (syncRef.current) clearTimeout(syncRef.current);
    };
  }, []);

  useEffect(() => {
    if (!client) return;

    const handleEvent = (event: Event) => {
      const eventType = event.type;

      if (
        eventType === "message.new" ||
        eventType === "notification.message_new"
      ) {
        if (event.user?.id === client.userID) return;
        if (event.channel_type) {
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

      if (
        eventType === "notification.added_to_channel" ||
        eventType === "notification.removed_from_channel" ||
        eventType === "channel.deleted" ||
        eventType === "channel.updated" ||
        eventType === "connection.recovered"
      ) {
        scheduleSyncFetch();
      }
    };

    const listener = client.on(handleEvent);

    return () => {
      listener.unsubscribe();
    };
  }, [client, fetchUnreadCounts, scheduleSyncFetch]);

  return { unreadByType };
}
