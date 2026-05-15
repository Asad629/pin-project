import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { Badge } from "@/components/ui/badge";
import { getActionInfo } from "@/lib/constants/log-actions";
import { useAuthStore } from "@/lib/stores";
import { cn } from "@/lib/utils";
import type { ChatChannelType } from "@/types/stream-chat";
import { CheckCircle2, Megaphone, XCircle } from "lucide-react";
import { useMemo } from "react";
import { FaBullhorn, FaShieldAlt } from "react-icons/fa";
import type { ChannelPreviewUIComponentProps } from "stream-chat-react";
import { ChatAvatar } from "./chat-avatar";
import { GroupAvatar } from "./group-avatar";
import { formatTimestamp, getDepartmentColor } from "./utils/channel-helpers";

export function CustomChannelPreview(props: ChannelPreviewUIComponentProps) {
  const { channel, setActiveChannel, activeChannel, unread = 0 } = props;

  const { user } = useAuthStore();

  // Get latest message for dependency tracking
  const latestMessage = useMemo(() => {
    if (!channel) return null;
    const messages = channel.state.messages || [];
    return messages[messages.length - 1];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channel?.state?.messages]);

  const channelData = useMemo(() => {
    if (!channel) return null;
    const { data } = channel;
    const members = Object.values(channel.state.members || {});
    const messages = channel.state.messages || [];
    const lastMessage = messages[messages.length - 1];

    const channelType = channel.type as ChatChannelType;

    const channelData = data as Record<string, unknown> | undefined;
    const channelName = (channelData?.name as string) || "Unnamed Channel";
    const status = channelData?.status as string | undefined;
    const departmentColor = channelData?.departmentColor as string | undefined;
    const departmentIcon = channelData?.departmentIcon as string | undefined;

    let displayName =
      channelType === "broadcast" ? "PIN ANNOUNCEMENTS" : channelName;
    let displayImage: string | undefined;
    let displayInitials: string | undefined;
    let userDepartmentColor: string | undefined;

    if (channelType === "direct" && members.length === 2 && user) {
      const otherMember = members.find((m) => m.user_id !== user.id);
      if (otherMember?.user) {
        displayName = otherMember.user.name || "User";
        displayImage = otherMember.user.image;
        displayInitials = displayName
          .split(" ")
          .map((n: string) => n[0])
          .join("")
          .toUpperCase()
          .slice(0, 2);
        userDepartmentColor = getDepartmentColor(otherMember.user);
      }
    } else {
      displayInitials = channelName
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
    }

    let messagePreview =
      channelType === "broadcast"
        ? "Tips, news, and announcements from the Pin team"
        : "No messages yet";
    let messageSender: string | undefined;

    if (lastMessage) {
      const text = lastMessage.text || "";
      messagePreview = text.slice(0, 50) + (text.length > 50 ? "..." : "");

      if (channelType !== "direct" && channelType !== "broadcast") {
        messageSender = lastMessage.user?.name;
      }
    }

    const timestamp = lastMessage?.created_at
      ? formatTimestamp(new Date(lastMessage.created_at))
      : "";

    const lastMessageCustom = lastMessage as unknown as Record<string, unknown>;
    const isLastMessageUpdate = !!lastMessageCustom?.isUpdate;
    const isLastMessageActivityLog = !!lastMessageCustom?.isActivityLog;
    const lastMessageLogAction = lastMessageCustom?.logAction as
      | string
      | undefined;

    if (isLastMessageActivityLog) {
      messageSender = undefined;
    }

    return {
      channelType,
      displayName,
      displayImage,
      displayInitials,
      messagePreview,
      messageSender,
      timestamp,
      memberCount: members.length,
      status,
      departmentColor,
      departmentIcon,
      userDepartmentColor,
      isLastMessageUpdate,
      isLastMessageActivityLog,
      lastMessageLogAction,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channel, user, latestMessage]);

  if (!channel || !channelData) return null;

  const isActive = activeChannel?.id === channel.id;
  const hasUnread = unread > 0;
  const isPinOrIncident =
    channelData.channelType === "pin" || channelData.channelType === "incident";
  const isCompleted =
    isPinOrIncident &&
    (channelData.status === "COMPLETE" || channelData.status === "CLOSED");
  const isCancelled = isPinOrIncident && channelData.status === "CANCELLED";

  return (
    <div
      onClick={() => setActiveChannel?.(channel)}
      className={cn(
        "flex items-center gap-3 p-3 cursor-pointer transition-colors border-b hover:bg-muted/50",
        isActive &&
          !isCompleted &&
          !isCancelled &&
          channelData.channelType !== "broadcast" &&
          "bg-muted border-l-4 border-l-blue-600",
        isActive &&
          isCompleted &&
          "bg-green-500/10 border-l-4 border-l-green-600",
        isActive && isCancelled && "bg-red-500/10 border-l-4 border-l-red-600",
        isActive &&
          channelData.channelType === "broadcast" &&
          "bg-purple-500/10 border-l-4 border-l-purple-400",
        !isActive && "border-l-4 border-l-transparent",
        isCompleted && !isActive && "bg-green-500/5 hover:bg-green-500/10",
        isCancelled && !isActive && "bg-red-500/5 hover:bg-red-500/10",
        channelData.channelType === "broadcast" &&
          !isActive &&
          "bg-purple-500/5 hover:bg-purple-500/10",
      )}
    >
      {channelData.channelType === "broadcast" ? (
        <div className="shrink-0">
          <div className="w-11 h-11 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center">
            <Megaphone className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          </div>
        </div>
      ) : channelData.channelType === "incident" ? (
        <div className="shrink-0">
          <div className="w-11 h-11 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center">
            <FaShieldAlt className="w-5 h-5 text-red-500" />
          </div>
        </div>
      ) : channelData.channelType === "department" &&
        channelData.departmentColor ? (
        <div className="shrink-0 relative">
          <DepartmentIcon
            department={{
              id: "temp",
              name: channelData.displayName,
              color: channelData.departmentColor,
              icon: channelData.departmentIcon || "",
              createdAt: "",
              tenantId: "",
            }}
            containerSize={44}
            size={22}
          />
          <div
            className="absolute -bottom-1 -right-1 min-w-[18px] h-[18px] rounded-full flex items-center justify-center shadow-sm px-0.5 border border-background"
            style={{ backgroundColor: channelData.departmentColor }}
          >
            <span className="text-[9px] font-bold text-white">
              {channelData.memberCount}
            </span>
          </div>
        </div>
      ) : channelData.channelType === "pin" && channelData.departmentColor ? (
        <div className="shrink-0">
          <DepartmentIcon
            department={{
              id: "temp",
              name: channelData.displayName,
              color: channelData.departmentColor,
              icon: channelData.departmentIcon || "",
              createdAt: "",
              tenantId: "",
            }}
            containerSize={44}
            size={22}
          />
        </div>
      ) : channelData.channelType === "group" ? (
        <div className="shrink-0">
          <GroupAvatar channel={channel} size={44} excludeUserId={user?.id} />
        </div>
      ) : (
        <div className="shrink-0">
          <ChatAvatar
            name={channelData.displayName}
            image={channelData.displayImage}
            size={44}
          />
        </div>
      )}

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2 min-w-0">
            {isCompleted && (
              <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400 shrink-0" />
            )}
            {isCancelled && (
              <XCircle className="h-4 w-4 text-red-600 dark:text-red-400 shrink-0" />
            )}
            <span
              className={cn(
                "text-sm truncate",
                hasUnread
                  ? "font-semibold text-foreground"
                  : "font-medium text-foreground",
              )}
            >
              {channelData.displayName}
            </span>
          </div>
          {channelData.timestamp && (
            <span
              className={cn(
                "text-xs shrink-0 ml-2",
                hasUnread
                  ? "text-blue-600 font-semibold"
                  : "text-muted-foreground",
              )}
            >
              {channelData.timestamp}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <p
            className={cn(
              "text-xs truncate flex items-center gap-1",
              hasUnread
                ? "text-foreground font-medium"
                : "text-muted-foreground",
            )}
          >
            {channelData.isLastMessageUpdate && (
              <FaBullhorn className="h-3 w-3 text-green-700 dark:text-green-400 shrink-0" />
            )}
            {channelData.isLastMessageActivityLog &&
              channelData.lastMessageLogAction && (
                <span
                  className={cn(
                    "shrink-0 [&>svg]:w-3 [&>svg]:h-3",
                    getActionInfo(channelData.lastMessageLogAction).color,
                  )}
                >
                  {getActionInfo(channelData.lastMessageLogAction).icon}
                </span>
              )}
            {channelData.messageSender && (
              <span className="font-semibold">
                {channelData.messageSender}:{" "}
              </span>
            )}
            {channelData.messagePreview}
          </p>
          {unread > 0 && (
            <Badge
              variant="default"
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs h-5 px-2 shrink-0"
            >
              {unread}
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
}
