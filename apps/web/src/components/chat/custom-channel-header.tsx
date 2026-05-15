import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/stores";
import type { ChatChannelType } from "@/types/stream-chat";
import { CheckCircle2, Megaphone, Pencil, Users, XCircle } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { FaShieldAlt } from "react-icons/fa";
import { useChannelStateContext } from "stream-chat-react";
import { ChannelMembersDialog } from "./channel-members-dialog";
import { ChatAvatar } from "./chat-avatar";
import { EditGroupNameDialog } from "./edit-group-name-dialog";
import { GroupAvatar } from "./group-avatar";
import { getDepartmentColor } from "./utils/channel-helpers";

export function CustomChannelHeader() {
  const { channel } = useChannelStateContext();
  const { user } = useAuthStore();

  const channelName = useMemo(() => {
    const channelData = channel.data as Record<string, unknown> | undefined;
    return (channelData?.name as string) || "Unnamed Channel";
  }, [channel.data]);

  const channelInfo = useMemo(() => {
    const { id, data } = channel;
    const members = Object.values(channel.state.members || {});

    const channelData = data as Record<string, unknown> | undefined;

    const channelType = channel.type as ChatChannelType;

    let computedChannelName =
      channelType === "broadcast" ? "PIN ANNOUNCEMENTS" : channelName;

    const status = channelData?.status as string | undefined;
    const departmentColor = channelData?.departmentColor as string | undefined;
    const departmentIcon = channelData?.departmentIcon as string | undefined;

    let displayImage: string | undefined;
    let displayInitials: string | undefined;
    let userDepartmentColor: string | undefined;

    if (channelType === "direct" && members.length === 2 && user) {
      const otherMember = members.find((m) => m.user_id !== user.id);
      if (otherMember?.user) {
        computedChannelName = otherMember.user.name || "User";
        displayImage = otherMember.user.image;
        displayInitials = (otherMember.user.name || "U")
          .split(" ")
          .map((n: string) => n[0])
          .join("")
          .toUpperCase()
          .slice(0, 2);
        userDepartmentColor = getDepartmentColor(otherMember.user);
      }
    }

    const pinId = channelType === "pin" ? id : undefined;
    const incidentId = channelType === "incident" ? id : undefined;

    let subtitle = "";
    let hasMembers = false;

    if (channelType === "broadcast") {
      subtitle = "Tips, news, and announcements from the Pin team";
    } else if (channelType === "incident") {
      if (members.length > 1) {
        subtitle = `${members.length} members`;
        hasMembers = true;
      }
    } else if (channelType === "department") {
      subtitle = `${members.length} members`;
      hasMembers = true;
    } else if (channelType === "pin") {
      if (members.length > 1) {
        subtitle = `${members.length} members`;
        hasMembers = true;
      }
    } else if (channelType === "direct") {
      subtitle = "";
    } else {
      subtitle = `${members.length} members`;
      hasMembers = true;
    }

    return {
      channelType,
      channelName: computedChannelName,
      subtitle,
      status,
      departmentColor,
      departmentIcon,
      displayImage,
      displayInitials,
      userDepartmentColor,
      showMembers: channelType !== "direct",
      pinId,
      incidentId,
      hasMembers,
    };
  }, [channel, channelName, user]);

  return (
    <div className="flex items-center justify-between px-4 py-3 border-b bg-surface">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {channelInfo.channelType === "broadcast" ? (
          <div className="shrink-0">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-400 flex items-center justify-center">
              <Megaphone className="w-5 h-5 text-indigo-600" />
            </div>
          </div>
        ) : channelInfo.channelType === "incident" ? (
          <div className="shrink-0">
            <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center">
              <FaShieldAlt className="w-5 h-5 text-red-600" />
            </div>
          </div>
        ) : channelInfo.channelType === "department" &&
          channelInfo.departmentColor ? (
          <div className="shrink-0 relative">
            <DepartmentIcon
              department={{
                id: "temp",
                name: channelInfo.channelName,
                color: channelInfo.departmentColor,
                icon: channelInfo.departmentIcon || "",
                createdAt: "",
                tenantId: "",
              }}
              containerSize={40}
              size={20}
            />
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-surface flex items-center justify-center shadow-sm">
              <Users className="w-3 h-3 text-muted-foreground" />
            </div>
          </div>
        ) : channelInfo.channelType === "pin" && channelInfo.departmentColor ? (
          <div className="shrink-0">
            <DepartmentIcon
              department={{
                id: "temp",
                name: channelInfo.channelName,
                color: channelInfo.departmentColor,
                icon: channelInfo.departmentIcon || "",
                createdAt: "",
                tenantId: "",
              }}
              containerSize={40}
              size={20}
            />
          </div>
        ) : channelInfo.channelType === "group" ? (
          <div className="shrink-0">
            <GroupAvatar channel={channel} size={40} excludeUserId={user?.id} />
          </div>
        ) : (
          <div className="shrink-0">
            <ChatAvatar
              name={channelInfo.channelName}
              image={channelInfo.displayImage}
              size={40}
            />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {channelInfo.pinId ? (
              <Link
                href={`/pins/${channelInfo.pinId}`}
                className="font-semibold text-foreground truncate hover:underline"
              >
                {channelInfo.channelName}
              </Link>
            ) : channelInfo.incidentId ? (
              <Link
                href={`/incidents/${channelInfo.incidentId}`}
                className="font-semibold text-foreground truncate hover:underline"
              >
                {channelInfo.channelName}
              </Link>
            ) : (
              <h2 className="font-semibold text-foreground truncate">
                {channelInfo.channelName}
              </h2>
            )}
            {(channelInfo.status === "COMPLETE" ||
              channelInfo.status === "CLOSED") && (
              <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
            )}
            {channelInfo.status === "CANCELLED" && (
              <XCircle className="h-4 w-4 text-red-600 shrink-0" />
            )}
            {channelInfo.channelType === "group" && (
              <EditGroupNameDialog
                channel={channel}
                currentName={channelInfo.channelName}
              >
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="h-6 w-6 shrink-0 text-muted-foreground hover:text-foreground"
                  title="Edit group name"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
              </EditGroupNameDialog>
            )}
          </div>
          {channelInfo.hasMembers ? (
            <ChannelMembersDialog channel={channel}>
              <button className="text-sm text-muted-foreground hover:underline text-left">
                {channelInfo.subtitle}
              </button>
            </ChannelMembersDialog>
          ) : (
            <p className="text-sm text-muted-foreground">
              {channelInfo.subtitle}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
