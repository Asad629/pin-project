import { useCallback } from "react";
import { ActivityLogSystemMessage, EntityChatTab } from "src/features/chat";
import useIncidentDetails from "src/hooks/incidents/useIncidentDetails";

interface ChatTabProps {
  incidentId: string;
  isVisible?: boolean;
  messageId?: string;
}

const ChatTab = ({ incidentId, isVisible, messageId }: ChatTabProps) => {
  const { incident, updateFollowers } = useIncidentDetails(incidentId);
  const boundUpdateFollowers = useCallback(
    (followerIds: string[]) => updateFollowers({ incidentId, followerIds }),
    [incidentId, updateFollowers],
  );

  return (
    <EntityChatTab
      entityId={incidentId}
      entityType="incident"
      followers={incident?.followers}
      updateFollowers={boundUpdateFollowers}
      MessageSystem={ActivityLogSystemMessage}
      isVisible={isVisible}
      messageId={messageId}
    />
  );
};

export default ChatTab;
