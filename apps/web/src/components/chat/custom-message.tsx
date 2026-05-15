"use client";

import { BroadcastMessageContent } from "@/components/chat/broadcast-system-message";
import type { MessageWithCustomData } from "@/types/stream-chat";
import { Megaphone } from "lucide-react";
import type { LocalMessage } from "stream-chat";
import {
  MessageSimple,
  useChannelStateContext,
  useMessageContext,
} from "stream-chat-react";

interface CustomMessageProps {
  showLogsOnly?: boolean;
  showUpdatesOnly?: boolean;
  showMessagesOnly?: boolean;
}

export function CustomMessage({
  showLogsOnly = false,
  showUpdatesOnly = false,
  showMessagesOnly = false,
}: CustomMessageProps) {
  const { message } = useMessageContext();
  const { channel } = useChannelStateContext();
  const typedMessage = message as unknown as MessageWithCustomData;
  const isUpdate = typedMessage.isUpdate === true;
  const isBroadcast = channel?.type === "broadcast";

  if (isBroadcast) {
    return (
      <BroadcastMessageContent message={message as unknown as LocalMessage} />
    );
  }

  if (showLogsOnly) {
    return null;
  }

  if (showUpdatesOnly && !isUpdate) {
    return null;
  }

  if (showMessagesOnly && isUpdate) {
    return null;
  }

  if (isUpdate) {
    const senderName = message.user?.name || message.user?.id || "Unknown";
    const timeString = message.created_at
      ? new Date(message.created_at).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      : "";

    return (
      <div className="px-4 py-1">
        <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-3.5">
          <div className="flex items-center gap-1.5 mb-1.5">
            <Megaphone className="h-3.5 w-3.5 text-green-700 dark:text-green-400" />
            <span className="text-[11px] font-bold text-green-700 dark:text-green-400 tracking-wide">
              UPDATE
            </span>
          </div>
          <p className="text-[15px] text-foreground leading-5">
            {message.text}
          </p>
          <div className="mt-2">
            <span className="text-xs font-medium text-muted-foreground">
              {senderName}
              {timeString ? ` \u2022 ${timeString}` : ""}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return <MessageSimple />;
}
