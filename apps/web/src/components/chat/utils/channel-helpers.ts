import type { ChatChannelType } from "@/types/stream-chat";

export function parseCid(
  cid: string | undefined,
): { channelType: ChatChannelType; channelId: string } | undefined {
  if (!cid) return undefined;
  const colonIndex = cid.indexOf(":");
  if (colonIndex === -1) return undefined;
  return {
    channelType: cid.slice(0, colonIndex) as ChatChannelType,
    channelId: cid.slice(colonIndex + 1),
  };
}

export function getDepartmentColor(user: unknown): string | undefined {
  return (user as Record<string, unknown> | undefined)?.departmentColor as
    | string
    | undefined;
}

export function formatTimestamp(date: Date): string {
  const now = new Date();
  const messageDate = new Date(date);

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const messageDay = new Date(
    messageDate.getFullYear(),
    messageDate.getMonth(),
    messageDate.getDate(),
  );

  if (messageDay.getTime() === today.getTime()) {
    return messageDate.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  }

  if (messageDay.getTime() === yesterday.getTime()) {
    return "Yesterday";
  }

  const diffDays = Math.floor(
    (today.getTime() - messageDay.getTime()) / (1000 * 60 * 60 * 24),
  );
  if (diffDays < 7) {
    return messageDate.toLocaleDateString("en-US", { weekday: "long" });
  }

  return messageDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}
