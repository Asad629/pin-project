interface LogMessageBase {
  isSystemAction: boolean;
  performerName: string;
  action: string;
  oldStatus?: string;
  newStatus?: string;
  oldTitle?: string;
  newTitle?: string;
  followerNames?: string[];
  equipmentName?: string;
  oldLocationName?: string;
  newLocationName?: string;
}

export function buildLogMessageText(
  data: LogMessageBase,
  actionTextMap: Record<string, string>,
): string {
  const actor = data.isSystemAction ? "System" : data.performerName;
  const base =
    actionTextMap[data.action] || data.action.toLowerCase().replace(/_/g, " ");
  let text = `${actor} ${base}`;

  if (data.action === "STATUS_CHANGED" && data.oldStatus && data.newStatus) {
    text += ` from ${data.oldStatus} to ${data.newStatus}`;
  }

  if (
    data.action === "EDITED" &&
    data.oldTitle &&
    data.newTitle &&
    data.oldTitle !== data.newTitle
  ) {
    text += `: "${data.oldTitle}" → "${data.newTitle}"`;
  }

  if (
    (data.action === "FOLLOWERS_ADDED" ||
      data.action === "FOLLOWERS_REMOVED") &&
    data.followerNames?.length
  ) {
    text += `: ${data.followerNames.join(", ")}`;
  }

  if (
    (data.action === "EQUIPMENT_LINKED" ||
      data.action === "EQUIPMENT_REMOVED") &&
    data.equipmentName
  ) {
    text += `: ${data.equipmentName}`;
  }

  if (data.action === "LOCATION_UPDATED") {
    const oldLoc = data.oldLocationName || "None";
    const newLoc = data.newLocationName || "None";
    text += `: ${oldLoc} → ${newLoc}`;
  }

  return text;
}
