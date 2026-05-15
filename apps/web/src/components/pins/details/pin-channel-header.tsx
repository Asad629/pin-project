import { ChannelMembersDialog } from "@/components/chat/channel-members-dialog";
import { useMemo } from "react";
import { useChannelStateContext } from "stream-chat-react";

export function PinChannelHeader() {
  const { channel } = useChannelStateContext();

  const channelInfo = useMemo(() => {
    const members = Object.values(channel.state.members || {});

    const subtitle = members.length > 1 ? `${members.length} members` : "";

    return {
      subtitle,
      hasMembers: members.length > 1,
    };
  }, [channel]);

  return (
    <div className="flex items-center px-4 py-3 border-b bg-surface">
      {channelInfo.hasMembers ? (
        <ChannelMembersDialog channel={channel}>
          <button className="text-sm text-muted-foreground hover:underline">
            {channelInfo.subtitle}
          </button>
        </ChannelMembersDialog>
      ) : (
        <p className="text-sm text-muted-foreground">{channelInfo.subtitle}</p>
      )}
    </div>
  );
}
