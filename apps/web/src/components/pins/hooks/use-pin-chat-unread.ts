import { useEffect, useState } from "react";
import type { StreamChat } from "stream-chat";

export function usePinChatUnread(
  client: StreamChat | null,
  entityId: string | undefined,
  entityType: "pin" | "incident" = "pin",
) {
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!client || !entityId || !client.userID) {
      return;
    }

    let mounted = true;
    const channel = client.channel(entityType, entityId);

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
      channel.stopWatching().catch(() => {});
    };
  }, [client, entityId, entityType]);

  return unreadCount;
}
