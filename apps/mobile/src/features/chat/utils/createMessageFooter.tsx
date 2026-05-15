import { useCallback } from "react";
import CustomMessageFooter from "../components/CustomMessageFooter";

export function createMessageFooter(channelType: string, channelId: string) {
  return function ChannelMessageFooter() {
    const getMessageInfoRoute = useCallback(
      (messageCreatedAt: string, currentUserId: string) => ({
        pathname: "/chat/[type]/[channelId]/message-info" as const,
        params: {
          type: channelType,
          channelId,
          messageCreatedAt,
          currentUserId,
        },
      }),
      [channelId],
    );

    return <CustomMessageFooter getMessageInfoRoute={getMessageInfoRoute} />;
  };
}
