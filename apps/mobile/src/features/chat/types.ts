import type { ChannelData as StreamChannelData } from "stream-chat";
import type { ReadStatus } from "./components/MessageReadStatus";

export type ChatChannelType =
  | "pin"
  | "incident"
  | "direct"
  | "group"
  | "department"
  | "broadcast";

export const ALL_CHANNEL_TYPES: ChatChannelType[] = [
  "pin",
  "incident",
  "direct",
  "group",
  "department",
  "broadcast",
];

export interface StreamChatUser {
  id: string;
  name?: string;
  firstName?: string;
  image?: string;
}

export interface StreamChatMember {
  user_id: string;
  user?: StreamChatUser;
}

export interface CustomChannelData extends Partial<StreamChannelData> {
  name?: string;
  status?: string;
  deletedAt?: string | null;
  departmentColor?: string;
  departmentIcon?: string;
}

export interface ChatMember {
  id: string;
  name: string;
  image?: string;
}

export interface MessageWithCustomData {
  title?: string;
  isUpdate?: boolean;
  isActivityLog?: boolean;
  isAlert?: boolean;
  alertLevel?: string;
  logAction?: string;
  performerName?: string;
  isSystemAction?: boolean;
  oldStatus?: string;
  newStatus?: string;
  oldTitle?: string;
  newTitle?: string;
  oldDescription?: string;
  newDescription?: string;
  followerNames?: string[];
  equipmentName?: string;
  oldLocationName?: string;
  newLocationName?: string;
  oldAssigneeName?: string;
  newAssigneeName?: string;
  oldDepartmentName?: string;
  newDepartmentName?: string;
  oldDepartmentColor?: string;
  newDepartmentColor?: string;
  oldAssigneeDepartmentColor?: string;
  newAssigneeDepartmentColor?: string;
  oldDepartmentIcon?: string;
  newDepartmentIcon?: string;
  oldDueDateTime?: string;
  newDueDateTime?: string;
  checklistItemText?: string;
  checklistItemDone?: boolean;
  reportNumber?: number;
  noteContent?: string;
  timeSpentMinutes?: number;
  metadata?: Record<string, unknown>;
  text?: string;
  created_at?: string | Date;
  [key: string]: unknown;
}

export type MentionUser = {
  id: string;
  name: string;
  image?: string;
};

export interface ChannelMemberInfo {
  id: string;
  name: string;
  image?: string;
}

export interface ChannelDepartmentInfo {
  color?: string;
  icon?: string;
}

export interface MessageSearchResult {
  messageId: string;
  messageText: string;
  senderName: string;
  senderId: string;
  channelId: string;
  channelName: string;
  channelType: ChatChannelType;
  createdAt: Date;
  departmentColor?: string;
  departmentIcon?: string;
}

export interface ChannelData {
  channelId: string;
  channelName: string;
  memberNames: string[];
  otherMember?: ChannelMemberInfo;
  groupMembers?: ChannelMemberInfo[];
  department?: ChannelDepartmentInfo;
  lastMessage?: string;
  lastMessageSender?: string;
  lastMessageAt?: Date;
  unreadCount: number;
  type: ChatChannelType;
  isLastMessageMine: boolean;
  lastMessageStatus?: ReadStatus;
  isLastMessageUpdate?: boolean;
  isLastMessageActivityLog?: boolean;
  lastMessageLogAction?: string;
  status?: string;
  memberCount?: number;
}

export type AttachmentFilterType = "photos" | "videos" | "documents";

export const ATTACHMENT_FILTER_MAP = {
  photos: "image",
  videos: "video",
  documents: "file",
} as const;

export interface SearchResultAttachment {
  type: string;
  imageUrl?: string;
  thumbUrl?: string;
  assetUrl?: string;
  title?: string;
  fileSize?: number;
  mimeType?: string;
}

export interface AttachmentSearchResult {
  messageId: string;
  channelId: string;
  channelName: string;
  channelType: ChatChannelType;
  senderName: string;
  senderId: string;
  createdAt: Date;
  attachments: SearchResultAttachment[];
  departmentColor?: string;
  departmentIcon?: string;
}
