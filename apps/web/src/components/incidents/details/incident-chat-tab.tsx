"use client";

import { ActivityLogSystemMessage } from "@/components/chat/activity-log-system-message";
import { EntityChatTab } from "@/components/chat/entity-chat-tab";
import { useIncidentDetails } from "@/components/incidents/hooks/use-incident-details";
import { useCallback } from "react";

interface IncidentChatTabProps {
  incidentId: string;
}

export function IncidentChatTab({ incidentId }: IncidentChatTabProps) {
  const { incident, updateFollowers } = useIncidentDetails(incidentId);

  const handleUpdateFollowers = useCallback(
    (params: Record<string, unknown>) =>
      updateFollowers(params as { incidentId: string; followerIds: string[] }),
    [updateFollowers],
  );

  return (
    <EntityChatTab
      entityId={incidentId}
      entityType="incident"
      MessageSystem={ActivityLogSystemMessage}
      followers={incident?.followers}
      updateFollowers={handleUpdateFollowers}
    />
  );
}
