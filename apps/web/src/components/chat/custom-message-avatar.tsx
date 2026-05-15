"use client";

import { ChatAvatar } from "@/components/chat/chat-avatar";
import type { AvatarProps } from "stream-chat-react";
import { useChatContext } from "stream-chat-react";

export function CustomMessageAvatar({
  image,
  name,
  user,
  className,
}: AvatarProps) {
  const { client } = useChatContext();

  if (user?.id === client.userID) return null;

  return (
    <div
      className={`str-chat__avatar str-chat__message-sender-avatar ${className || ""}`}
      data-testid="avatar"
      title={name}
    >
      <ChatAvatar name={name || ""} image={image || undefined} size={32} />
    </div>
  );
}
