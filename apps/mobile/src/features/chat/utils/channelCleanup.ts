import type { Channel as StreamChannel } from "stream-chat";

export function safeStopWatching(channel: StreamChannel | null): void {
  if (!channel) return;
  channel.stopWatching().catch(() => {});
}
