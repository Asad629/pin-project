import { getFullName } from "@/utils/name";
import { Text, View } from "@react-pdf/renderer";
import type { IncidentLogEntry } from "../types";
import { C, s } from "./styles";

interface ActivityLogProps {
  logs: IncidentLogEntry[];
}

const ACTION_LABELS: Record<string, string> = {
  CREATED: "Created",
  STATUS_CHANGED: "Status Changed",
  EDITED: "Edited",
  REPORT_UPDATED: "Report Updated",
  REPORT_CREATED: "Report Created",
  REPORT_DELETED: "Report Deleted",
  FOLLOWERS_ADDED: "Followers Added",
  FOLLOWERS_REMOVED: "Followers Removed",
  LOCATION_UPDATED: "Location Updated",
  EQUIPMENT_LINKED: "Equipment Linked",
  EQUIPMENT_REMOVED: "Equipment Removed",
  CONVERTED_FROM_PIN: "Converted from Pin",
  CLOSED: "Closed",
};

const STATUS_LABELS: Record<string, string> = {
  OPEN: "Open",
  DISPATCHED: "Dispatched",
  ON_SCENE: "On Scene",
  CLEARED: "Cleared",
  CLOSED: "Closed",
};

function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatStatusChange(
  oldStatus: string | null | undefined,
  newStatus: string | null | undefined,
): string {
  if (!oldStatus || !newStatus) return "";
  const from = STATUS_LABELS[oldStatus] ?? oldStatus;
  const to = STATUS_LABELS[newStatus] ?? newStatus;
  return `${from} > ${to}`;
}

export function ActivityLog({ logs }: ActivityLogProps) {
  if (logs.length === 0) return null;

  return (
    <View break>
      <Text style={s.sectionTitle}>Activity Log ({logs.length})</Text>
      <View style={s.tableHeader}>
        <Text style={[s.tableCellHeader, { width: "25%" }]}>Time</Text>
        <Text style={[s.tableCellHeader, { width: "25%" }]}>Action</Text>
        <Text style={[s.tableCellHeader, { width: "25%" }]}>By</Text>
        <Text style={[s.tableCellHeader, { width: "25%" }]}>Details</Text>
      </View>
      {logs.slice(0, 50).map((log) => (
        <View key={log.id} style={s.tableRow}>
          <Text style={[s.tableCell, { width: "25%" }]}>
            {formatDate(log.createdAt)}
          </Text>
          <Text style={[s.tableCell, { width: "25%" }]}>
            {ACTION_LABELS[log.action] ?? log.action}
          </Text>
          <Text style={[s.tableCell, { width: "25%" }]}>
            {log.isSystemAction
              ? "System"
              : log.performedBy
                ? getFullName(log.performedBy)
                : "-"}
          </Text>
          <Text style={[s.tableCell, { width: "25%", color: C.gray.medium }]}>
            {formatStatusChange(log.oldStatus, log.newStatus)}
          </Text>
        </View>
      ))}
    </View>
  );
}
