import type { Channel } from "stream-chat";
import type { ReadStatus } from "../components/MessageReadStatus";
import type {
  ChannelData,
  ChannelDepartmentInfo,
  ChannelMemberInfo,
  CustomChannelData,
  MessageWithCustomData,
  StreamChatUser,
} from "../types";
import { getChannelDisplayName, getMemberNames } from "./channelName";
import { calculateReadStatus } from "./readStatus";

export function transformChannel(
  channel: Channel,
  currentUserId: string,
): ChannelData {
  const type = channel.type as import("../types").ChatChannelType;
  const channelData = channel.data as CustomChannelData | undefined;
  const messages = channel.state.messages;
  const lastMessage =
    messages.length > 0 ? messages[messages.length - 1] : undefined;
  const members = channel.state.members || {};
  const memberNames = getMemberNames(members, currentUserId);
  const isLastMessageMine = lastMessage?.user?.id === currentUserId;

  let otherMember: ChannelMemberInfo | undefined;
  let groupMembers: ChannelMemberInfo[] | undefined;

  if (type === "direct") {
    const other = Object.values(members).find(
      (m) => m.user_id !== currentUserId,
    );
    if (other?.user) {
      const user = other.user as StreamChatUser;
      otherMember = {
        id: user.id || "",
        name: user.name || "",
        image: user.image,
      };
    }
  } else if (type === "group" || type === "department") {
    groupMembers = Object.values(members)
      .filter((m) => m.user_id !== currentUserId)
      .slice(0, 4)
      .map((m) => {
        const user = m.user as StreamChatUser | undefined;
        return {
          id: m.user_id || "",
          name: user?.name || "",
          image: user?.image,
        };
      });
  }

  let department: ChannelDepartmentInfo | undefined;
  if (
    (type === "pin" || type === "department") &&
    channelData?.departmentColor
  ) {
    department = {
      color: channelData.departmentColor,
      icon: channelData.departmentIcon,
    };
  }

  let lastMessageStatus: ReadStatus | undefined;
  if (isLastMessageMine && lastMessage?.created_at) {
    const memberArray = Object.values(members).map((m) => ({
      user_id: m.user_id || "",
      user: m.user as StreamChatUser | undefined,
    }));
    lastMessageStatus = calculateReadStatus(
      lastMessage.created_at,
      currentUserId,
      memberArray,
      channel.state.read || {},
    );
  }

  return {
    channelId: channel.id || "",
    channelName: getChannelDisplayName(channel, type, currentUserId),
    memberNames,
    otherMember,
    groupMembers,
    department,
    lastMessage:
      lastMessage?.text ||
      (lastMessage?.attachments?.length ? "Sent an attachment" : undefined),
    lastMessageSender: lastMessage?.user?.name,
    lastMessageAt: lastMessage?.created_at
      ? new Date(lastMessage.created_at)
      : undefined,
    unreadCount: channel.countUnread() || 0,
    type,
    isLastMessageMine,
    lastMessageStatus,
    isLastMessageUpdate: !!(lastMessage as MessageWithCustomData)?.isUpdate,
    isLastMessageActivityLog: !!(lastMessage as MessageWithCustomData)
      ?.isActivityLog,
    lastMessageLogAction: (lastMessage as MessageWithCustomData)?.logAction,
    status: channelData?.status,
    memberCount: Object.keys(members).length,
  };
}
