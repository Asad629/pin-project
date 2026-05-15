"use client";

import { EntityMentionSuggestionList } from "@/components/chat/entity-mention-suggestion-list";
import { useIncidentDetails } from "@/components/incidents/hooks/use-incident-details";
import { usePinDetails } from "@/components/pins/hooks/use-pin-details";
import { useMemo } from "react";
import type { SuggestionListProps } from "stream-chat-react";
import { useChannelStateContext } from "stream-chat-react";

export function ChatTabSuggestionList(props: SuggestionListProps) {
  const { channel, members } = useChannelStateContext();
  const channelId = channel?.id || "";

  const memberIds = useMemo(() => {
    if (!members) return new Set<string>();
    return new Set(
      Object.values(members)
        .map((m) => m.user_id)
        .filter(Boolean) as string[],
    );
  }, [members]);

  const channelType = channel?.type;

  if (channelType === "pin") {
    return (
      <PinChannelMentionList
        {...props}
        pinId={channelId}
        channelMemberIds={memberIds}
      />
    );
  }

  if (channelType === "incident") {
    return (
      <IncidentChannelMentionList
        {...props}
        incidentId={channelId}
        channelMemberIds={memberIds}
      />
    );
  }

  return (
    <EntityMentionSuggestionList
      {...props}
      channelMemberIds={memberIds}
      entityId=""
      entityType="pin"
    />
  );
}

interface PinChannelMentionListProps extends SuggestionListProps {
  pinId: string;
  channelMemberIds: Set<string>;
}

function PinChannelMentionList({
  pinId,
  channelMemberIds,
  ...props
}: PinChannelMentionListProps) {
  const { pin, updateFollowers } = usePinDetails(pinId);

  return (
    <EntityMentionSuggestionList
      {...props}
      channelMemberIds={channelMemberIds}
      entityId={pinId}
      entityType="pin"
      followers={pin?.followers}
      updateFollowers={
        updateFollowers as unknown as (
          params: Record<string, unknown>,
        ) => Promise<unknown>
      }
    />
  );
}

interface IncidentChannelMentionListProps extends SuggestionListProps {
  incidentId: string;
  channelMemberIds: Set<string>;
}

function IncidentChannelMentionList({
  incidentId,
  channelMemberIds,
  ...props
}: IncidentChannelMentionListProps) {
  const { incident, updateFollowers } = useIncidentDetails(incidentId);

  return (
    <EntityMentionSuggestionList
      {...props}
      channelMemberIds={channelMemberIds}
      entityId={incidentId}
      entityType="incident"
      followers={incident?.followers}
      updateFollowers={
        updateFollowers as unknown as (
          params: Record<string, unknown>,
        ) => Promise<unknown>
      }
    />
  );
}
