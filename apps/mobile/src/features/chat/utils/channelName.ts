import type { Channel } from "stream-chat";
import type { ChatChannelType, CustomChannelData } from "../types";

interface ChannelMember {
  user_id?: string;
  user?: {
    id?: string;
    name?: string;
  };
}

export function getMemberNames(
  members: Record<string, ChannelMember> | ChannelMember[],
  currentUserId: string,
): string[] {
  const memberArray = Array.isArray(members) ? members : Object.values(members);
  return memberArray
    .filter((m) => m.user_id !== currentUserId)
    .map((m) => m.user?.name || "Unknown")
    .filter(Boolean);
}

export function formatMemberNames(
  memberNames: string[],
  maxLength = 40,
): string {
  if (memberNames.length === 0) return "Group Chat";

  const joined = memberNames.join(", ");
  if (joined.length <= maxLength) return joined;

  return joined.substring(0, maxLength - 3) + "...";
}

export function getChannelDisplayName(
  channel: Channel,
  type: ChatChannelType,
  currentUserId: string,
): string {
  const data = channel.data as CustomChannelData | undefined;
  const members = channel.state?.members || {};
  const memberNames = getMemberNames(members, currentUserId);

  return getChannelDisplayNameFromData(data?.name, type, memberNames);
}

export function getChannelDisplayNameFromData(
  channelName: string | undefined,
  type: ChatChannelType,
  memberNames: string[],
): string {
  if (type === "broadcast") {
    return "PIN ANNOUNCEMENTS";
  }

  if (type === "direct") {
    const memberName = memberNames.find((n) => n !== "Unknown");
    if (memberName) return memberName;
    if (channelName) return channelName;
    return memberNames[0] || "Direct Message";
  }

  if (channelName) {
    return channelName;
  }

  if (type === "group") {
    return formatMemberNames(memberNames);
  }

  return "Conversation";
}
