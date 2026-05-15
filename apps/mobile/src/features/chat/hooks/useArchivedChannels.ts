import { useCallback, useEffect, useMemo, useState } from "react";
import { useChatContext } from "src/contexts/ChatContext";
import type {
  Channel,
  ChannelFilters,
  ChannelOptions,
  ChannelSort,
} from "stream-chat";
import type { ChannelData, ChatChannelType } from "../types";
import { ALL_CHANNEL_TYPES } from "../types";
import { transformChannel } from "../utils/transformChannel";

export interface UseArchivedChannelsReturn {
  channels: ChannelData[];
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
  unarchiveChannel: (channelId: string, type: ChatChannelType) => Promise<void>;
}

export function useArchivedChannels(): UseArchivedChannelsReturn {
  const { client, isConnected } = useChatContext();
  const [channels, setChannels] = useState<Channel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const filters: ChannelFilters = useMemo(
    () => ({
      type: { $in: ALL_CHANNEL_TYPES } as unknown as string,
      members: { $in: [client?.userID || ""] },
      hidden: true,
    }),
    [client?.userID],
  );

  const sort: ChannelSort = useMemo(() => ({ last_message_at: -1 }), []);

  const options: ChannelOptions = useMemo(
    () => ({
      state: false,
      watch: false,
    }),
    [],
  );

  const fetchArchivedChannels = useCallback(async () => {
    if (!client || !isConnected) {
      setChannels([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const archivedChannels = await client.queryChannels(
        filters,
        sort,
        options,
      );
      setChannels(archivedChannels);
    } catch (err) {
      setError(
        err instanceof Error
          ? err
          : new Error("Failed to fetch archived channels"),
      );
    } finally {
      setIsLoading(false);
    }
  }, [client, isConnected, filters, sort, options]);

  useEffect(() => {
    fetchArchivedChannels();
  }, [fetchArchivedChannels]);

  const unarchiveChannel = useCallback(
    async (channelId: string, type: ChatChannelType) => {
      if (!client) return;

      try {
        const channel = client.channel(type, channelId);
        await channel.show();
        await fetchArchivedChannels();
      } catch (error) {
        console.error("Failed to unarchive channel:", error);
        throw error;
      }
    },
    [client, fetchArchivedChannels],
  );

  const transformedChannels: ChannelData[] = useMemo(() => {
    if (!client?.userID) return [];
    return channels.map((channel) =>
      transformChannel(channel, client.userID as string),
    );
  }, [channels, client?.userID]);

  return {
    channels: transformedChannels,
    isLoading,
    error,
    refetch: fetchArchivedChannels,
    unarchiveChannel,
  };
}
