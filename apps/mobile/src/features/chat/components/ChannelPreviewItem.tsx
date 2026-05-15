import { useRouter } from "expo-router";
import React, { memo, useCallback, useMemo } from "react";
import type { SwipeableMethods } from "react-native-gesture-handler/ReanimatedSwipeable";
import { toast } from "sonner-native";
import { useChatContext } from "src/contexts/ChatContext";
import { mixpanel } from "src/mixpanel";
import type { ChannelPreviewMessengerProps } from "stream-chat-expo";
import { navigateToChat } from "../utils/navigateToChat";
import { transformChannel } from "../utils/transformChannel";
import SwipeableChatListItem from "./SwipeableChatListItem";

interface ChannelPreviewItemProps extends ChannelPreviewMessengerProps {
  setOpenSwipeableRef?: (ref: SwipeableMethods | null) => void;
}

const ChannelPreviewItem = memo(function ChannelPreviewItem({
  channel,
  unread,
  setOpenSwipeableRef,
}: ChannelPreviewItemProps) {
  const router = useRouter();

  const { client } = useChatContext();
  const currentUserId = client?.userID || "";

  const data = useMemo(
    () => transformChannel(channel, currentUserId),
    [
      channel,
      currentUserId,
      channel.data,
      channel.state.messages.length,
      channel.state.last_message_at,
      unread,
    ],
  );

  const handlePress = useCallback(() => {
    mixpanel.track("Chat Opened", {
      channelId: data.channelId,
      type: data.type,
      source: "chat_list",
    });

    navigateToChat(router, data.channelId, data.type);
  }, [router, data.channelId, data.type]);

  const handleArchive = useCallback(
    async (channelId: string) => {
      mixpanel.track("Chat Archived", { channelId });

      try {
        const ch = client?.channel(data.type, channelId);
        await ch?.hide();
        toast("Chat archived", {
          action: {
            label: "Undo",
            onClick: async () => {
              await ch?.show();
            },
          },
        });
      } catch {
        toast.error("Failed to archive chat");
      }
    },
    [client],
  );

  return (
    <SwipeableChatListItem
      channelId={data.channelId}
      channelName={data.channelName}
      type={data.type}
      memberNames={data.memberNames}
      otherMember={data.otherMember}
      groupMembers={data.groupMembers}
      department={data.department}
      lastMessage={data.lastMessage}
      lastMessageSender={data.lastMessageSender}
      lastMessageAt={data.lastMessageAt}
      unreadCount={data.unreadCount}
      isLastMessageMine={data.isLastMessageMine}
      lastMessageStatus={data.lastMessageStatus}
      isLastMessageUpdate={data.isLastMessageUpdate}
      isLastMessageActivityLog={data.isLastMessageActivityLog}
      lastMessageLogAction={data.lastMessageLogAction}
      status={data.status}
      memberCount={data.memberCount}
      onPress={handlePress}
      onArchive={handleArchive}
      setOpenSwipeableRef={setOpenSwipeableRef}
    />
  );
});

export default ChannelPreviewItem;
