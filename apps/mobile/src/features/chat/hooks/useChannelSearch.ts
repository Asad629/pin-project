import { useEffect, useState } from "react";
import useDebounce from "src/hooks/shared/useDebounce";
import type {
  Channel,
  ChannelFilters,
  ChannelOptions,
  ChannelSort,
  StreamChat,
} from "stream-chat";
import { isChannelSoftDeleted } from "../utils/channelUtils";

const MIN_QUERY_LENGTH = 1;
const DEBOUNCE_DELAY = 350;
const CHANNEL_SEARCH_LIMIT = 30;

interface UseChannelSearchReturn {
  channels: Channel[];
  isSearching: boolean;
}

export function useChannelSearch(
  client: StreamChat | null,
  userId: string,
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
          members: { $in: [userId] },
          name: { $autocomplete: debouncedQuery },
        } as ChannelFilters;

        const sort: ChannelSort = { last_message_at: -1 };
        const options: ChannelOptions = {
          limit: CHANNEL_SEARCH_LIMIT,
          state: false,
          presence: false,
        };

        const results = await client.queryChannels(filters, sort, options);

        if (abortController.signal.aborted) return;

        setChannels(results.filter((ch) => !isChannelSoftDeleted(ch)));
      } catch (error) {
        if (abortController.signal.aborted) return;
        console.warn("Channel search failed:", error);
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
