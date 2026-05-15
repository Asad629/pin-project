import type { ChatChannelType, MessageSearchResult } from "@/types/stream-chat";
import { ALL_CHANNEL_TYPES } from "@/types/stream-chat";
import { useCallback, useEffect, useState } from "react";
import type { ChannelFilters, StreamChat } from "stream-chat";
import { parseCid } from "../utils/channel-helpers";

const MIN_QUERY_LENGTH = 2;
const DEBOUNCE_DELAY = 350;
const SEARCH_LIMIT = 100;

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

interface UseMessageSearchReturn {
  results: MessageSearchResult[];
  isSearching: boolean;
  isLoadingMore: boolean;
  hasSearched: boolean;
  hasNextPage: boolean;
  loadMore: () => void;
}

function transformResults(
  results: Awaited<ReturnType<StreamChat["search"]>>["results"],
  client: StreamChat,
  userId: string,
): MessageSearchResult[] {
  return results.map((r) => {
    const msg = r.message;
    const parsed = parseCid(msg.cid);
    const channelId = parsed?.channelId || "";
    const channelType = parsed?.channelType || ("group" as ChatChannelType);
    const chan = msg.channel as
      | {
          name?: string;
          departmentColor?: string;
          departmentIcon?: string;
        }
      | undefined;

    let channelName = chan?.name || "";
    if (!channelName) {
      const cid = msg.cid || `${channelType}:${channelId}`;
      const activeChannel = client.activeChannels[cid];
      if (activeChannel) {
        const data = activeChannel.data as Record<string, unknown> | undefined;
        if (data?.name) {
          channelName = data.name as string;
        } else if (channelType === "direct") {
          const members = Object.values(activeChannel.state.members || {});
          const other = members.find((m) => m.user_id !== userId);
          channelName = other?.user?.name || "Direct Message";
        } else if (channelType === "group") {
          const members = Object.values(activeChannel.state.members || {});
          const names = members
            .filter((m) => m.user_id !== userId)
            .map((m) => m.user?.name || "Unknown");
          channelName = names.length > 0 ? names.join(", ") : "Group Chat";
        }
      } else if (channelType === "direct") {
        channelName = msg.user?.name || "Direct Message";
      }
    }

    return {
      messageId: msg.id,
      messageText: msg.text || "",
      senderName: msg.user?.name || "Unknown",
      senderId: msg.user?.id || "",
      channelId,
      channelName,
      channelType,
      createdAt: new Date(msg.created_at || Date.now()),
      departmentColor: chan?.departmentColor,
      departmentIcon: chan?.departmentIcon,
    };
  });
}

export function useMessageSearch(
  client: StreamChat | null,
  userId: string | undefined,
  searchQuery: string,
): UseMessageSearchReturn {
  const [results, setResults] = useState<MessageSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | undefined>(undefined);

  const debouncedQuery = useDebounce(searchQuery.trim(), DEBOUNCE_DELAY);

  useEffect(() => {
    if (!client || !userId || debouncedQuery.length < MIN_QUERY_LENGTH) {
      setResults([]);
      setIsSearching(false);
      setNextCursor(undefined);
      if (debouncedQuery.length === 0) {
        setHasSearched(false);
      }
      return;
    }

    const abortController = new AbortController();

    const performSearch = async () => {
      setIsSearching(true);
      setNextCursor(undefined);

      try {
        const filters: ChannelFilters = {
          type: { $in: ALL_CHANNEL_TYPES },
          members: { $in: [userId] },
        } as unknown as ChannelFilters;

        const page1 = await client.search(
          filters,
          { text: { $autocomplete: debouncedQuery } },
          { limit: SEARCH_LIMIT, sort: [{ created_at: -1 as const }] },
        );

        if (abortController.signal.aborted) return;

        let allResults = transformResults(page1.results, client, userId);
        let cursor = page1.next || undefined;

        if (cursor) {
          try {
            const page2 = await client.search(
              filters,
              { text: { $autocomplete: debouncedQuery } },
              {
                limit: SEARCH_LIMIT,
                sort: [{ created_at: -1 as const }],
                next: cursor,
              },
            );

            if (abortController.signal.aborted) return;

            allResults = [
              ...allResults,
              ...transformResults(page2.results, client, userId),
            ];
            cursor = page2.next || undefined;
          } catch {
            // page 2 failed — keep page 1 results
          }
        }

        setResults(allResults);
        setNextCursor(cursor);
        setHasSearched(true);
      } catch {
        if (abortController.signal.aborted) return;
        setResults([]);
        setHasSearched(true);
      } finally {
        if (!abortController.signal.aborted) {
          setIsSearching(false);
        }
      }
    };

    performSearch();

    return () => {
      abortController.abort();
    };
  }, [client, userId, debouncedQuery]);

  const loadMore = useCallback(async () => {
    if (!client || !userId || !nextCursor || isLoadingMore || isSearching)
      return;

    setIsLoadingMore(true);

    try {
      const filters: ChannelFilters = {
        type: { $in: ALL_CHANNEL_TYPES },
        members: { $in: [userId] },
      } as unknown as ChannelFilters;

      const response = await client.search(
        filters,
        { text: { $autocomplete: debouncedQuery } },
        {
          limit: SEARCH_LIMIT,
          sort: [{ created_at: -1 as const }],
          next: nextCursor,
        },
      );

      setResults((prev) => [
        ...prev,
        ...transformResults(response.results, client, userId),
      ]);
      setNextCursor(response.next || undefined);
    } catch {
      // keep existing results on load-more failure
    } finally {
      setIsLoadingMore(false);
    }
  }, [client, userId, debouncedQuery, nextCursor, isLoadingMore, isSearching]);

  return {
    results,
    isSearching,
    isLoadingMore,
    hasSearched,
    hasNextPage: !!nextCursor,
    loadMore,
  };
}
