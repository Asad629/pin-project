import { useCallback } from "react";
import { EntityChatTab, SystemMessages } from "src/features/chat";
import usePinDetails from "src/hooks/pins/usePinDetails";

interface ChatTabProps {
  pinId: string;
  isVisible?: boolean;
  messageId?: string;
}

const ChatTab = ({ pinId, isVisible, messageId }: ChatTabProps) => {
  const { pin, updateFollowers } = usePinDetails(pinId);
  const boundUpdateFollowers = useCallback(
    (followerIds: string[]) => updateFollowers({ pinId, followerIds }),
    [pinId, updateFollowers],
  );

  return (
    <EntityChatTab
      entityId={pinId}
      entityType="pin"
      followers={pin?.followers}
      updateFollowers={boundUpdateFollowers}
      MessageSystem={SystemMessages}
      isVisible={isVisible}
      messageId={messageId}
    />
  );
};

export default ChatTab;
