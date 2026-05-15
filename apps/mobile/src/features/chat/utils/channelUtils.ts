import type { Channel } from "stream-chat";
import type { ChatChannelType, CustomChannelData } from "../types";

export function parseCid(cid: string): { type: ChatChannelType; id: string } {
  const colonIndex = cid.indexOf(":");
  if (colonIndex === -1) return { type: "pin", id: cid };
  return {
    type: cid.substring(0, colonIndex) as ChatChannelType,
    id: cid.substring(colonIndex + 1),
  };
}

export function isChannelSoftDeleted(channel: Channel): boolean {
  const channelData = channel.data as CustomChannelData | undefined;
  return channelData?.deletedAt != null;
}
