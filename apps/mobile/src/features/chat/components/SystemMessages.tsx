import React from "react";
import type { LocalMessage } from "stream-chat";
import type { MessageWithCustomData } from "../types";
import ActivityLogSystemMessage from "./ActivityLogSystemMessage";
import AlertSystemMessage from "./AlertSystemMessage";

interface SystemMessagesProps {
  message: LocalMessage;
}

const SystemMessages = ({ message }: SystemMessagesProps) => {
  const msg = message as unknown as MessageWithCustomData;

  if (msg.isAlert) {
    return <AlertSystemMessage message={msg} />;
  }

  if (msg.isActivityLog) {
    return <ActivityLogSystemMessage message={message} />;
  }

  return null;
};

export default SystemMessages;
