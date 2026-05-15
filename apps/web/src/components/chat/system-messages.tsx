import { MessageWithCustomData } from "@/types/stream-chat";
import { EventComponentProps } from "stream-chat-react";
import { ActivityLogSystemMessage } from "./activity-log-system-message";
import { AlertSystemMessage } from "./alert-system-message";

const SystemMessages = (props: EventComponentProps) => {
  const message = props.message as MessageWithCustomData;

  if (message.isAlert && typeof props) {
    return <AlertSystemMessage {...props} />;
  }

  if (message.isActivityLog) {
    return <ActivityLogSystemMessage {...props} />;
  }

  return null;
};

export default SystemMessages;
