import type { Channel } from "stream-chat";

export function isChannelSoftDeleted(channel: Channel): boolean {
  const data = channel.data as Record<string, unknown> | undefined;
  return data?.deletedAt != null;
}
