"use client";

import { EntityChatTab } from "@/components/chat/entity-chat-tab";
import SystemMessages from "@/components/chat/system-messages";
import { usePinDetails } from "@/components/pins/hooks/use-pin-details";
import { useCallback } from "react";

interface PinChatTabProps {
  pinId: string;
}

export function PinChatTab({ pinId }: PinChatTabProps) {
  const { pin, updateFollowers } = usePinDetails(pinId);

  const handleUpdateFollowers = useCallback(
    (params: Record<string, unknown>) =>
      updateFollowers(params as { pinId: string; followerIds: string[] }),
    [updateFollowers],
  );

  return (
    <EntityChatTab
      entityId={pinId}
      entityType="pin"
      MessageSystem={SystemMessages}
      followers={pin?.followers}
      updateFollowers={handleUpdateFollowers}
    />
  );
}
