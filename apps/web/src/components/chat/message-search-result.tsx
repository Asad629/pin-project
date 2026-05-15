import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { cn } from "@/lib/utils";
import type { MessageSearchResult } from "@/types/stream-chat";
import { Megaphone } from "lucide-react";
import { useMemo } from "react";
import { FaShieldAlt } from "react-icons/fa";
import type { Channel } from "stream-chat";
import { ChatAvatar } from "./chat-avatar";
import { GroupAvatar } from "./group-avatar";
import { formatTimestamp } from "./utils/channel-helpers";

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function HighlightedText({ text, query }: { text: string; query: string }) {
  if (!query.trim()) {
    return (
      <span className="text-xs text-muted-foreground truncate">{text}</span>
    );
  }

  const escaped = escapeRegex(query.trim());
  const regex = new RegExp(`(${escaped})`, "gi");
  const parts = text.split(regex);

  return (
    <span className="text-xs text-muted-foreground truncate">
      {parts.map((part, i) =>
        regex.test(part) ? (
          <span key={i} className="font-bold text-foreground bg-yellow-500/20">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </span>
  );
}

interface MessageSearchResultItemProps {
  result: MessageSearchResult;
  searchQuery: string;
  onClick: (result: MessageSearchResult) => void;
  channel?: Channel;
  userId?: string;
}

export function MessageSearchResultItem({
  result,
  searchQuery,
  onClick,
  channel,
  userId,
}: MessageSearchResultItemProps) {
  const avatar = useMemo(() => {
    if (result.channelType === "broadcast") {
      return (
        <div className="w-11 h-11 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center">
          <Megaphone className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
        </div>
      );
    }
    if (result.channelType === "incident") {
      return (
        <div className="w-11 h-11 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center">
          <FaShieldAlt className="w-5 h-5 text-red-500" />
        </div>
      );
    }
    if (
      (result.channelType === "department" || result.channelType === "pin") &&
      result.departmentColor &&
      result.departmentIcon
    ) {
      return (
        <DepartmentIcon
          department={{
            id: "temp",
            name: result.channelName,
            color: result.departmentColor,
            icon: result.departmentIcon,
            createdAt: "",
            tenantId: "",
          }}
          containerSize={44}
          size={22}
        />
      );
    }
    if (result.channelType === "group" && channel) {
      return <GroupAvatar channel={channel} size={44} excludeUserId={userId} />;
    }
    if (result.channelType === "direct" && channel && userId) {
      const members = Object.values(channel.state.members || {});
      const otherMember = members.find((m) => m.user_id !== userId);
      return (
        <ChatAvatar
          name={
            otherMember?.user?.name || result.channelName || result.senderName
          }
          image={(otherMember?.user as { image?: string } | undefined)?.image}
          size={44}
        />
      );
    }
    return (
      <ChatAvatar name={result.channelName || result.senderName} size={44} />
    );
  }, [result, channel, userId]);

  const messagePreview = useMemo(() => {
    const text = result.messageText.slice(0, 100);
    if (result.channelType !== "direct") {
      return `${result.senderName}: ${text}`;
    }
    return text;
  }, [result]);

  return (
    <div
      onClick={() => onClick(result)}
      className={cn(
        "flex items-center gap-3 p-3 cursor-pointer transition-colors border-b",
        "hover:bg-muted/50 border-l-4 border-l-transparent",
      )}
    >
      <div className="shrink-0">{avatar}</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm font-medium text-foreground truncate">
            {result.channelName || "Unnamed Channel"}
          </span>
          <span className="text-xs text-muted-foreground shrink-0 ml-2">
            {formatTimestamp(result.createdAt)}
          </span>
        </div>
        <HighlightedText text={messagePreview} query={searchQuery} />
      </div>
    </div>
  );
}
