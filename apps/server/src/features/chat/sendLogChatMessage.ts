import type { ChannelType } from "./streamClient";
import { streamServerClient } from "./streamClient";

export interface LogChatMessageData {
  channelId: string;
  channelStreamType: ChannelType;
  action: string;
  performerId: string;
  performerName: string;
  text: string;
  customData?: Record<string, unknown>;
}

interface LogSystemMessage {
  text: string;
  user_id: string;
  type: "system";
  silent: true;
  skip_push: true;
  isActivityLog: true;
  logAction: string;
  performerName: string;
  [key: string]: unknown;
}

export async function sendLogChatMessage(
  data: LogChatMessageData,
): Promise<void> {
  const channel = streamServerClient.channel(
    data.channelStreamType,
    data.channelId,
    { created_by_id: data.performerId },
  );

  const response = await channel.query({ messages: { limit: 0 } });
  if (!response.channel) return;

  const message: LogSystemMessage = {
    text: data.text,
    user_id: data.performerId,
    type: "system",
    silent: true,
    skip_push: true,
    isActivityLog: true,
    logAction: data.action,
    performerName: data.performerName,
    ...data.customData,
  };

  await channel.sendMessage(message);
}
