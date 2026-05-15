"use client";

import type { EventComponentProps } from "stream-chat-react";
import { useChannelStateContext } from "stream-chat-react";
import { ActivityLogSystemMessage } from "./activity-log-system-message";
import { BroadcastSystemMessage } from "./broadcast-system-message";

export function UnifiedSystemMessage(props: EventComponentProps) {
  const { channel } = useChannelStateContext();
  if (channel?.type === "pin" || channel?.type === "incident") {
    return <ActivityLogSystemMessage {...props} />;
  }

  return <BroadcastSystemMessage {...props} />;
}
