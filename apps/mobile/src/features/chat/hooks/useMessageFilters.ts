import { useCallback, useEffect, useState } from "react";
import type { Channel as StreamChannel } from "stream-chat";
import type { MessageWithCustomData } from "../types";

interface UseMessageFiltersReturn {
  showLogsOnly: boolean;
  showUpdatesOnly: boolean;
  showMessagesOnly: boolean;
  updateCount: number;
  handleToggleLogsFilter: () => void;
  handleToggleUpdatesFilter: () => void;
  handleToggleMessagesFilter: () => void;
}

export function useMessageFilters(
  channel: StreamChannel | null,
): UseMessageFiltersReturn {
  const [showLogsOnly, setShowLogsOnly] = useState(false);
  const [showUpdatesOnly, setShowUpdatesOnly] = useState(false);
  const [showMessagesOnly, setShowMessagesOnly] = useState(false);
  const [updateCount, setUpdateCount] = useState(0);

  const handleToggleLogsFilter = useCallback(() => {
    setShowLogsOnly((prev) => {
      if (!prev) {
        setShowUpdatesOnly(false);
        setShowMessagesOnly(false);
      }
      return !prev;
    });
  }, []);

  const handleToggleUpdatesFilter = useCallback(() => {
    setShowUpdatesOnly((prev) => {
      if (!prev) {
        setShowLogsOnly(false);
        setShowMessagesOnly(false);
      }
      return !prev;
    });
  }, []);

  const handleToggleMessagesFilter = useCallback(() => {
    setShowMessagesOnly((prev) => {
      if (!prev) {
        setShowLogsOnly(false);
        setShowUpdatesOnly(false);
      }
      return !prev;
    });
  }, []);

  const countUpdates = useCallback(() => {
    if (!channel) return 0;
    return channel.state.messages.filter(
      (msg) => (msg as MessageWithCustomData).isUpdate === true,
    ).length;
  }, [channel]);

  useEffect(() => {
    if (!channel) return;

    const refreshCount = () => setUpdateCount(countUpdates());
    refreshCount();

    channel.on("message.new", refreshCount);
    channel.on("message.deleted", refreshCount);
    channel.on("message.updated", refreshCount);

    return () => {
      channel.off("message.new", refreshCount);
      channel.off("message.deleted", refreshCount);
      channel.off("message.updated", refreshCount);
    };
  }, [channel, countUpdates]);

  return {
    showLogsOnly,
    showUpdatesOnly,
    showMessagesOnly,
    updateCount,
    handleToggleLogsFilter,
    handleToggleUpdatesFilter,
    handleToggleMessagesFilter,
  };
}
