import type { Router } from "expo-router";
import type { ChatChannelType } from "../types";

export function navigateToChat(
  router: Router,
  channelId: string,
  type: ChatChannelType,
  messageId?: string,
): void {
  if (type === "pin") {
    router.push({
      pathname: "/(protected)/pins/[id]",
      params: { id: channelId, tab: "chat", ...(messageId && { messageId }) },
    });
    return;
  }

  if (type === "incident") {
    router.push({
      pathname: "/(protected)/incidents/[id]",
      params: { id: channelId, tab: "chat", ...(messageId && { messageId }) },
    });
    return;
  }

  router.push({
    pathname: "/(protected)/chat/[type]/[channelId]",
    params: { type, channelId, ...(messageId && { messageId }) },
  } as never);
}
