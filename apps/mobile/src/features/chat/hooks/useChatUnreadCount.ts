import { useEffect, useState } from "react";
import { useChatContext } from "src/contexts/ChatContext";
import type { ChatChannelType } from "../types";
import { safeStopWatching } from "../utils";

export function useChatUnreadCount(
  channelType: ChatChannelType,
  channelId: string,
): number {
  const { client, isConnected } = useChatContext();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!client || !isConnected || !channelId) {
      setUnreadCount(0);
      return;
    }

    let mounted = true;
    const channel = client.channel(channelType, channelId);

    const updateCount = () => {
      if (mounted) setUnreadCount(channel.countUnread());
    };

    channel
      .watch()
      .then(() => {
        if (!mounted) return;
        updateCount();
        channel.on("message.new", updateCount);
        channel.on("message.read", updateCount);
      })
      .catch(() => {
        if (mounted) setUnreadCount(0);
      });

    return () => {
      mounted = false;
      channel.off("message.new", updateCount);
      channel.off("message.read", updateCount);
      safeStopWatching(channel);
    };
  }, [client, isConnected, channelType, channelId]);

  return unreadCount;
}
