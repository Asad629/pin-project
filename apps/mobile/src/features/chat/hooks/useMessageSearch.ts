import { useCallback, useEffect, useState } from "react";
import useDebounce from "src/hooks/shared/useDebounce";
import type { ChannelFilters, StreamChat } from "stream-chat";
import type { MessageSearchResult } from "../types";
import { getChannelDisplayName } from "../utils/channelName";
import { parseCid } from "../utils/channelUtils";

const MIN_QUERY_LENGTH = 1;
const DEBOUNCE_DELAY = 350;
const SEARCH_LIMIT = 100;

interface UseMessageSearchReturn {
  results: MessageSearchResult[];
  isSearching: boolean;
  isLoadingMore: boolean;
  error: string | null;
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
    const cid = msg.cid || "";
    const { type: channelType, id: channelId } = parseCid(cid);
    const chan = msg.channel as unknown as
      | { name?: string; departmentColor?: string; departmentIcon?: string }
      | undefined;

    let channelName = chan?.name || "";
    if (!channelName) {
      const activeChannel = client.activeChannels[cid];
      if (activeChannel) {
        channelName = getChannelDisplayName(activeChannel, channelType, userId);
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
  userId: string,
  searchQuery: string,
): UseMessageSearchReturn {
  const [results, setResults] = useState<MessageSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | undefined>(undefined);

  const debouncedQuery = useDebounce(searchQuery.trim(), DEBOUNCE_DELAY);

  useEffect(() => {
    if (!client || !userId || debouncedQuery.length < MIN_QUERY_LENGTH) {
      setResults([]);
      setIsSearching(false);
      setError(null);
      setNextCursor(undefined);
      if (debouncedQuery.length === 0) {
        setHasSearched(false);
      }
      return;
    }

    const abortController = new AbortController();

    const performSearch = async () => {
      setIsSearching(true);
      setError(null);
      setNextCursor(undefined);

      try {
        const filters: ChannelFilters = {
          members: { $in: [userId] },
        };

        const response = await client.search(
          filters,
          { text: { $autocomplete: debouncedQuery } },
          { limit: SEARCH_LIMIT },
        );

        if (abortController.signal.aborted) return;

        setResults(transformResults(response.results, client, userId));
        setNextCursor(response.next || undefined);
        setHasSearched(true);
      } catch {
        if (abortController.signal.aborted) return;
        setError("Failed to search messages");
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
        members: { $in: [userId] },
      };

      const response = await client.search(
        filters,
        { text: { $autocomplete: debouncedQuery } },
        { limit: SEARCH_LIMIT, next: nextCursor },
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
    error,
    hasSearched,
    hasNextPage: !!nextCursor,
    loadMore,
  };
}
