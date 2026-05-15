import { buildLogMessageText } from "@/features/chat/logMessageText";
import { sendLogChatMessage } from "@/features/chat/sendLogChatMessage";
import { stripUndefined } from "@/utils/object";
import type { IncidentLogAction } from "@pin/database/generated/client";

interface IncidentLogMessageData {
  incidentId: string;
  action: IncidentLogAction;
  performerId: string;
  performerName: string;
  isSystemAction: boolean;
  oldStatus?: string;
  newStatus?: string;
  oldTitle?: string;
  newTitle?: string;
  oldDescription?: string;
  newDescription?: string;
  followerNames?: string[];
  equipmentName?: string;
  oldLocationName?: string;
  newLocationName?: string;
  reportNumber?: number;
  noteContent?: string;
}

const ACTION_TEXT: Record<string, string> = {
  CREATED: "reported this incident",
  INCIDENT_CREATED: "reported this incident",
  STATUS_CHANGED: "changed status",
  EDITED: "edited this incident",
  REPORT_CREATED: "created a report",
  REPORT_UPDATED: "updated a report",
  REPORT_DELETED: "deleted a report",
  FOLLOWERS_ADDED: "added followers",
  FOLLOWERS_REMOVED: "removed followers",
  LOCATION_UPDATED: "updated the location",
  EQUIPMENT_LINKED: "linked equipment",
  EQUIPMENT_REMOVED: "removed equipment",
  CONVERTED_FROM_PIN: "converted from a pin",
  CLOSED: "closed this incident",
  ASSIGNEE_CHANGED: "changed the assignee",
};

function buildMessageText(data: IncidentLogMessageData): string {
  let text = buildLogMessageText(data, ACTION_TEXT);

  if (
    (data.action === "REPORT_CREATED" ||
      data.action === "REPORT_UPDATED" ||
      data.action === "REPORT_DELETED") &&
    data.reportNumber
  ) {
    text += ` #${data.reportNumber}`;
  }

  return text;
}

export async function sendIncidentLogChatMessage(
  data: IncidentLogMessageData,
): Promise<void> {
  const { incidentId, action, performerId, performerName, ...payload } = data;

  const customData = stripUndefined({
    ...payload,
    followerNames: payload.followerNames?.length
      ? payload.followerNames
      : undefined,
  });

  const chatAction = action === "CREATED" ? "INCIDENT_CREATED" : action;

  await sendLogChatMessage({
    channelId: incidentId,
    channelStreamType: "incident",
    action: chatAction,
    performerId,
    performerName,
    text: buildMessageText(data),
    customData,
  });
}
