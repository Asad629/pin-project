import { getFullName } from "@/utils/name";
import { Text, View } from "@react-pdf/renderer";
import type { PinLogEntry } from "../types";
import { C, s } from "./styles";

interface ActivityLogProps {
  logs: PinLogEntry[];
}

const ACTION_LABELS: Record<string, string> = {
  CREATED: "Created",
  ASSIGNED: "Assigned",
  REASSIGNED: "Reassigned",
  UNASSIGNED: "Unassigned",
  STATUS_CHANGED: "Status Changed",
  EDITED: "Edited",
  DEPARTMENT_UPDATED: "Department Updated",
  FOLLOWERS_ADDED: "Followers Added",
  FOLLOWERS_REMOVED: "Followers Removed",
  STARTED_FOLLOWING: "Started Following",
  STOPPED_FOLLOWING: "Stopped Following",
  DUE_DATE_UPDATED: "Due Date Updated",
  LOCATION_UPDATED: "Location Updated",
  EQUIPMENT_LINKED: "Equipment Linked",
  EQUIPMENT_REMOVED: "Equipment Removed",
  CHECKLIST_ITEM_ADDED: "Checklist Item Added",
  CHECKLIST_ITEM_UPDATED: "Checklist Item Updated",
  CHECKLIST_ITEM_REMOVED: "Checklist Item Removed",
  URGENT_ENABLED: "Priority Enabled",
  URGENT_DISABLED: "Priority Disabled",
  INSTANCE_CANCELLED: "Instance Cancelled",
  SERIES_ENDED: "Series Ended",
  SERIES_PAUSED: "Series Paused",
  SERIES_RESUMED: "Series Resumed",
  SERIES_DELETED: "Series Deleted",
  SCHEDULE_UPDATED: "Schedule Updated",
  FORM_FIELD_ADDED: "Form Field Added",
  FORM_FIELD_UPDATED: "Form Field Updated",
  FORM_FIELD_DELETED: "Form Field Deleted",
  FORM_COMPLETED: "Form Completed",
  FORM_EDITED: "Form Edited",
  COMPLETION_DETAILS: "Completion Details",
  CONVERTED_TO_INCIDENT: "Converted to Incident",
  INCIDENT_REPORT_UPDATED: "Incident Report Updated",
};

const STATUS_LABELS: Record<string, string> = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  BLOCKED: "Blocked",
  CANCELLED: "Cancelled",
  COMPLETE: "Complete",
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
