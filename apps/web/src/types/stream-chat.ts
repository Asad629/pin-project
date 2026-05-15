import type { ChannelData } from "stream-chat";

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
  image?: string;
  online?: boolean;
  departmentId?: string;
  departmentName?: string;
  departmentColor?: string;
}

export interface StreamChatMember {
  user_id: string;
  user?: StreamChatUser;
}

export interface CustomChannelData extends Partial<ChannelData> {
  name?: string;
  status?: string;
  departmentColor?: string;
  departmentIcon?: string;
}

export interface ChatMember {
  id: string;
  name: string;
  departmentName?: string;
  departmentColor?: string;
}

export interface MessageWithCustomData {
  title?: string;
  isUpdate?: boolean;
  isAlert?: boolean;
  alertLevel?: string;
  isActivityLog?: boolean;
  logAction?: string;
  performerName?: string;
  isSystemAction?: boolean;
  oldStatus?: string;
  newStatus?: string;
  oldTitle?: string;
  newTitle?: string;
  oldDescription?: string;
  newDescription?: string;
  oldDueDateTime?: string;
  newDueDateTime?: string;
  checklistItemText?: string;
  checklistItemDone?: boolean;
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
  reportNumber?: number;
  noteContent?: string;
  timeSpentMinutes?: number;
  metadata?: Record<string, unknown>;
  [key: string]: unknown;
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
