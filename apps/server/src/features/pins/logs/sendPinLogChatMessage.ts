import { buildLogMessageText } from "@/features/chat/logMessageText";
import { sendLogChatMessage } from "@/features/chat/sendLogChatMessage";
import { stripUndefined } from "@/utils/object";
import type { PinLogAction } from "@pin/database/generated/client";

interface PinLogMessageData {
  pinId: string;
  action: PinLogAction;
  performerId: string;
  performerName: string;
  isSystemAction: boolean;
  oldStatus?: string;
  newStatus?: string;
  oldTitle?: string;
  newTitle?: string;
  oldDescription?: string;
  newDescription?: string;
  oldDueDateTime?: string;
  newDueDateTime?: string;
  checklistItemText?: string;
  checklistItemDone?: boolean;
  followerNames?: string[];
  equipmentName?: string;
  oldLocationName?: string;
  newLocationName?: string;
  oldAssigneeName?: string;
  newAssigneeName?: string;
  oldDepartmentName?: string;
  newDepartmentName?: string;
  oldDepartmentColor?: string;
  newDepartmentColor?: string;
  oldAssigneeDepartmentColor?: string;
  newAssigneeDepartmentColor?: string;
  oldDepartmentIcon?: string;
  newDepartmentIcon?: string;
  noteContent?: string;
  timeSpentMinutes?: number;
  metadata?: Record<string, unknown>;
}

const ACTION_TEXT: Record<string, string> = {
  CREATED: "created this pin",
  ASSIGNED: "assigned this pin",
  REASSIGNED: "reassigned this pin",
  UNASSIGNED: "unassigned this pin",
  STATUS_CHANGED: "changed status",
  EDITED: "edited this pin",
  DEPARTMENT_UPDATED: "updated department",
  LOCATION_UPDATED: "updated the location",
  EQUIPMENT_LINKED: "linked equipment",
  EQUIPMENT_REMOVED: "removed equipment",
  DUE_DATE_UPDATED: "updated the due date",
  CHECKLIST_ITEM_ADDED: "added checklist item",
  CHECKLIST_ITEM_UPDATED: "updated checklist item",
  CHECKLIST_ITEM_REMOVED: "removed checklist item",
  URGENT_ENABLED: "marked as high priority",
  URGENT_DISABLED: "unmarked high priority",
  FOLLOWERS_ADDED: "added followers",
  FOLLOWERS_REMOVED: "removed followers",
  STARTED_FOLLOWING: "started following",
  STOPPED_FOLLOWING: "stopped following",
  INSTANCE_CANCELLED: "cancelled this instance",
  SERIES_ENDED: "ended series",
  SERIES_PAUSED: "paused series",
  SERIES_RESUMED: "resumed series",
  SERIES_DELETED: "deleted series",
  SCHEDULE_UPDATED: "updated schedule",
  FORM_COMPLETED: "completed form",
  FORM_EDITED: "edited form",
  FORM_FIELD_ADDED: "added form field",
  FORM_FIELD_UPDATED: "updated form field",
  FORM_FIELD_DELETED: "deleted form field",
  COMPLETION_DETAILS: "completed this pin",
  CONVERTED_TO_INCIDENT: "converted to incident",
  INCIDENT_REPORT_UPDATED: "updated incident report",
};

function buildMessageText(data: PinLogMessageData): string {
  let text = buildLogMessageText(data, ACTION_TEXT);

  if (data.action === "REASSIGNED") {
    const oldName =
      data.oldAssigneeName || data.oldDepartmentName || "Unassigned";
    const newName =
      data.newAssigneeName || data.newDepartmentName || "Unassigned";
    text += `: ${oldName} → ${newName}`;
  }

  return text;
}

export async function sendPinLogChatMessage(
  data: PinLogMessageData,
): Promise<void> {
  const { pinId, action, performerId, performerName, ...payload } = data;

  const customData = stripUndefined({
    ...payload,
    followerNames: payload.followerNames?.length
      ? payload.followerNames
      : undefined,
  });

  await sendLogChatMessage({
    channelId: pinId,
    channelStreamType: "pin",
    action,
    performerId,
    performerName,
    text: buildMessageText(data),
    customData,
  });
}
