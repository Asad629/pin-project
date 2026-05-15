import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import type { Department } from "@pin/contracts/entities";
import React, { memo, useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { ColorPalette } from "shared/colors";
import { formatChatTimestamp } from "shared/utils/dateUtils";
import { useThemeColors } from "src/hooks/useThemeColors";
import type { ChatChannelType } from "../types";
import { getChannelDisplayNameFromData } from "../utils/channelName";
import { getActionInfo } from "./ActivityLogSystemMessage";
import ChannelAvatar from "./ChannelAvatar";
import MessageReadStatus, { type ReadStatus } from "./MessageReadStatus";

export interface MemberInfo {
  id: string;
  name: string;
  color?: string;
}

export interface ChatListItemProps {
  channelName: string;
  type: ChatChannelType;
  memberNames?: string[];
  otherMember?: MemberInfo;
  groupMembers?: MemberInfo[];
  department?: Partial<Department>;
  lastMessage?: string;
  lastMessageSender?: string;
  lastMessageAt?: Date;
  unreadCount: number;
  isLastMessageMine?: boolean;
  lastMessageStatus?: ReadStatus;
  isLastMessageUpdate?: boolean;
  isLastMessageActivityLog?: boolean;
  lastMessageLogAction?: string;
  status?: string;
  memberCount?: number;
  onPress: () => void;
}

const ChatListItem = memo(function ChatListItem({
  channelName,
  type,
  memberNames,
  otherMember,
  groupMembers,
  department,
  lastMessage,
  lastMessageSender,
  lastMessageAt,
  unreadCount,
  isLastMessageMine,
  lastMessageStatus,
  isLastMessageUpdate,
  isLastMessageActivityLog,
  lastMessageLogAction,
  status,
  memberCount,
  onPress,
}: ChatListItemProps) {
  const themeColors = useThemeColors();
  const styles = createStyles(themeColors);
  const hasUnread = unreadCount > 0;
  const showReadStatus =
    isLastMessageMine &&
    lastMessageStatus &&
    !hasUnread &&
    !isLastMessageActivityLog;
  const isPinOrIncident = type === "pin" || type === "incident";
  const isCompletedEntity =
    (status === "COMPLETE" || status === "CLOSED") && isPinOrIncident;
  const isCancelledEntity = status === "CANCELLED" && isPinOrIncident;

  const displayName = useMemo(
    () => getChannelDisplayNameFromData(channelName, type, memberNames || []),
    [channelName, type, memberNames],
  );

  const messagePreview = useMemo(() => {
    if (!lastMessage) return "No messages yet";

    if (isLastMessageActivityLog) return lastMessage;

    if (
      (type === "group" ||
        type === "pin" ||
        type === "incident" ||
        type === "department") &&
      lastMessageSender
    ) {
      return `${lastMessageSender}: ${lastMessage}`;
    }

    return lastMessage;
  }, [lastMessage, lastMessageSender, type, isLastMessageActivityLog]);

  const timeLabel = useMemo(() => {
    if (!lastMessageAt) return null;
    return formatChatTimestamp(lastMessageAt);
  }, [lastMessageAt]);

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.container,
        { backgroundColor: themeColors.ui.card },
        isCompletedEntity && { backgroundColor: themeColors.iconBg.green },
        isCancelledEntity && { backgroundColor: themeColors.iconBg.red },
        type === "broadcast" && { backgroundColor: themeColors.iconBg.purple },
      ]}
    >
      <View style={styles.left}>
        <ChannelAvatar
          type={type}
          size={44}
          otherMember={otherMember}
          groupMembers={groupMembers}
          department={department}
          memberCount={memberCount}
        />
        <View style={styles.textContainer}>
          <View style={styles.nameRow}>
            {isCompletedEntity && (
              <Ionicons
                name="checkmark-circle"
                size={18}
                color={themeColors.green.complete}
              />
            )}
            {isCancelledEntity && (
              <Ionicons
                name="close-circle"
                size={18}
                color={themeColors.red.primary}
              />
            )}
            <Text
              style={[
                styles.name,
                { color: themeColors.ui.text },
                hasUnread && styles.nameUnread,
              ]}
              numberOfLines={1}
            >
              {displayName}
            </Text>
          </View>
          <View style={styles.previewRow}>
            {showReadStatus && (
              <MessageReadStatus
                status={lastMessageStatus}
                style={styles.readStatus}
              />
            )}
            {isLastMessageUpdate && (
              <MaterialCommunityIcons
                name="bullhorn"
                size={13}
                color={themeColors.green.dark}
              />
            )}
            {isLastMessageActivityLog && lastMessageLogAction && (
              <Feather
                name={
                  getActionInfo(lastMessageLogAction, themeColors).icon as any
                }
                size={12}
                color={getActionInfo(lastMessageLogAction, themeColors).color}
              />
            )}
            <Text
              style={[
                styles.preview,
                {
                  color: hasUnread
                    ? themeColors.ui.textMuted
                    : themeColors.ui.textSecondary,
                },
                hasUnread && styles.previewUnread,
              ]}
              numberOfLines={1}
            >
              {messagePreview}
            </Text>
          </View>
        </View>
      </View>
      <View style={styles.right}>
        {timeLabel && (
          <Text
            style={[
              styles.time,
              {
                color: hasUnread
                  ? themeColors.blue.medium
                  : themeColors.ui.textSecondary,
              },
              hasUnread && styles.timeUnread,
            ]}
          >
            {timeLabel}
          </Text>
        )}
        {hasUnread && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadBadgeText}>
              {unreadCount > 99 ? "99+" : unreadCount}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
});

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: 12,
      paddingHorizontal: 16,
    },
    left: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
      gap: 12,
    },
    textContainer: {
      flex: 1,
      justifyContent: "center",
      gap: 2,
    },
    nameRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    name: {
      fontSize: 15,
      fontWeight: "600",
      flexShrink: 1,
    },
    nameUnread: {
      fontWeight: "700",
    },
    previewRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    preview: {
      fontSize: 13,
      flex: 1,
    },
    previewUnread: {
      fontWeight: "500",
    },
    right: {
      alignItems: "flex-end",
      gap: 4,
      marginLeft: 8,
    },
    time: {
      fontSize: 12,
    },
    timeUnread: {
      fontWeight: "600",
    },
    unreadBadge: {
      backgroundColor: colors.blue.medium,
      borderRadius: 10,
      minWidth: 20,
      height: 20,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 6,
    },
    unreadBadgeText: {
      color: "white",
      fontSize: 11,
      fontWeight: "600",
    },
    readStatus: {
      marginRight: 0,
    },
  });

export default ChatListItem;
