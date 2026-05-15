import { useCallback, useEffect, useState } from "react";
import type { Channel as StreamChannel, StreamChat } from "stream-chat";
import { safeStopWatching } from "../utils";

interface UseEntityChannelOptions {
  client: StreamChat | null;
  isConnected: boolean;
  entityId: string;
  entityType: "pin" | "incident";
}

interface UseEntityChannelReturn {
  channel: StreamChannel | null;
  isLoadingChannel: boolean;
  channelError: string | null;
  isAccessRestricted: boolean;
  reinit: () => void;
}

export function useEntityChannel({
  client,
  isConnected,
  entityId,
  entityType,
}: UseEntityChannelOptions): UseEntityChannelReturn {
  const [channel, setChannel] = useState<StreamChannel | null>(null);
  const [isLoadingChannel, setIsLoadingChannel] = useState(true);
  const [channelError, setChannelError] = useState<string | null>(null);
  const [isAccessRestricted, setIsAccessRestricted] = useState(false);
  const [reinitKey, setReinitKey] = useState(0);

  const reinit = useCallback(() => setReinitKey((k) => k + 1), []);

  useEffect(() => {
    if (!client || !isConnected || !entityId) return;

    let cancelled = false;
    let streamChannel: StreamChannel | null = null;

    const init = async () => {
      setIsLoadingChannel(true);
      setChannelError(null);

      try {
        streamChannel = client.channel(entityType, entityId);
        await streamChannel.watch();
        if (cancelled) return;

        setChannel(streamChannel);
      } catch (error) {
        if (cancelled) return;
        const err = error as {
          status?: number;
          response?: { status?: number; data?: { message?: string } };
        };
        if (err?.status === 403 || err?.response?.status === 403) {
          setIsAccessRestricted(true);
          setChannelError("Access restricted");
        } else {
          console.error(
            `Failed to initialize ${entityType} chat channel:`,
            error,
          );
          const errorData = err?.response?.data as any;
          setChannelError(
            errorData?.errors?.[0]?.detail ||
              errorData?.message ||
              "Failed to load chat. Please try again.",
          );
        }
      } finally {
        if (!cancelled) setIsLoadingChannel(false);
      }
    };

    init();

    return () => {
      cancelled = true;
      if (streamChannel) safeStopWatching(streamChannel);
    };
  }, [client, isConnected, entityId, entityType, reinitKey]);

  useEffect(() => {
    if (!client || !isAccessRestricted) return;

    const expectedCid = `${entityType}:${entityId}`;
    const handleAddedToChannel = (event: { channel?: { cid?: string } }) => {
      if (event.channel?.cid === expectedCid) {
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
    if (!channel) return;

    const handleMemberRemoved = (event: { user?: { id?: string } }) => {
      if (event.user?.id === client?.userID) {
        setChannel(null);
        setIsAccessRestricted(true);
        setChannelError("Access restricted");
      }
    };

    channel.on("member.removed", handleMemberRemoved);

    return () => {
      channel.off("member.removed", handleMemberRemoved);
    };
  }, [channel, client]);

  return {
    channel,
    isLoadingChannel,
    channelError,
    isAccessRestricted,
    reinit,
  };
}
