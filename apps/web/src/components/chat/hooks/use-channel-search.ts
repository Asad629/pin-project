import { ALL_CHANNEL_TYPES } from "@/types/stream-chat";
import { useEffect, useState } from "react";
import type {
  Channel,
  ChannelFilters,
  ChannelOptions,
  ChannelSort,
  StreamChat,
} from "stream-chat";

const MIN_QUERY_LENGTH = 2;
const DEBOUNCE_DELAY = 350;
const CHANNEL_SEARCH_LIMIT = 30;

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

interface UseChannelSearchReturn {
  channels: Channel[];
  isSearching: boolean;
}

export function useChannelSearch(
  client: StreamChat | null,
  userId: string | undefined,
  searchQuery: string,
): UseChannelSearchReturn {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const debouncedQuery = useDebounce(searchQuery.trim(), DEBOUNCE_DELAY);

  useEffect(() => {
    if (!client || !userId || debouncedQuery.length < MIN_QUERY_LENGTH) {
      setChannels([]);
      setIsSearching(false);
      return;
    }

    const abortController = new AbortController();

    const performSearch = async () => {
      setIsSearching(true);

      try {
        const filters: ChannelFilters = {
          type: { $in: ALL_CHANNEL_TYPES },
          members: { $in: [userId] },
          name: { $autocomplete: debouncedQuery },
        } as unknown as ChannelFilters;

        const sort: ChannelSort = { last_message_at: -1 };
        const options: ChannelOptions = {
          limit: CHANNEL_SEARCH_LIMIT,
          state: false,
          presence: false,
        };

        const results = await client.queryChannels(filters, sort, options);

        if (abortController.signal.aborted) return;

        setChannels(results);
      } catch {
        if (abortController.signal.aborted) return;
        setChannels([]);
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

  return { channels, isSearching };
}
