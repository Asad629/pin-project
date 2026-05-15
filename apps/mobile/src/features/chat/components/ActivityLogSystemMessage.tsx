import { Feather } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import type { ColorPalette } from "shared/colors";
import { formatHourAndMinute, formatMonthAndDay } from "shared/utils/dateUtils";
import { formatTimeSpent } from "shared/utils/timeUtils";
import { STATUS_OPTIONS_MAP } from "src/constants";
import { getIncidentStatusConfig } from "src/features/incidents/constants/incidentStatusConfig";
import { useThemeColors } from "src/hooks/useThemeColors";
import type { LocalMessage } from "stream-chat";
import type { MessageWithCustomData } from "../types";

interface ActivityLogSystemMessageProps {
  message: LocalMessage;
}

export function getActionInfoMap(
  colors: ColorPalette,
): Record<string, { label: string; icon: string; color: string }> {
  return {
    CREATED: {
      label: "Created",
      icon: "plus-circle",
      color: colors.blue.medium,
    },
    INCIDENT_CREATED: {
      label: "Reported",
      icon: "shield",
      color: colors.red.medium,
    },
    ASSIGNED: {
      label: "Assigned",
      icon: "user-check",
      color: colors.blue.medium,
    },
    REASSIGNED: {
      label: "Reassigned",
      icon: "users",
      color: colors.yellow.medium,
    },
    UNASSIGNED: {
      label: "Unassigned",
      icon: "user-x",
      color: colors.gray.medium,
    },
    STATUS_CHANGED: {
      label: "Status Changed",
      icon: "refresh-cw",
      color: colors.blue.medium,
    },
    EDITED: { label: "Edited", icon: "edit-3", color: colors.gray.dark },
    DEPARTMENT_UPDATED: {
      label: "Department Updated",
      icon: "briefcase",
      color: colors.yellow.medium,
    },
    LOCATION_UPDATED: {
      label: "Location Updated",
      icon: "map-pin",
      color: colors.blue.medium,
    },
    EQUIPMENT_LINKED: {
      label: "Equipment Linked",
      icon: "tool",
      color: colors.orange.medium,
    },
    EQUIPMENT_REMOVED: {
      label: "Equipment Removed",
      icon: "tool",
      color: colors.red.medium,
    },
    DUE_DATE_UPDATED: {
      label: "Due Date Updated",
      icon: "calendar",
      color: colors.yellow.medium,
    },
    CHECKLIST_ITEM_ADDED: {
      label: "Checklist Item Added",
      icon: "check-square",
      color: colors.blue.medium,
    },
    CHECKLIST_ITEM_UPDATED: {
      label: "Checklist Item Updated",
      icon: "check-square",
      color: colors.gray.medium,
    },
    CHECKLIST_ITEM_REMOVED: {
      label: "Checklist Item Removed",
      icon: "minus-square",
      color: colors.red.medium,
    },
    URGENT_ENABLED: {
      label: "Marked High Priority",
      icon: "alert-circle",
      color: colors.red.medium,
    },
    URGENT_DISABLED: {
      label: "Unmarked High Priority",
      icon: "alert-circle",
      color: colors.gray.medium,
    },
    FOLLOWERS_ADDED: {
      label: "Added followers",
      icon: "user-plus",
      color: colors.blue.medium,
    },
    FOLLOWERS_REMOVED: {
      label: "Removed followers",
      icon: "user-minus",
      color: colors.gray.medium,
    },
    STARTED_FOLLOWING: {
      label: "Started following",
      icon: "eye",
      color: colors.blue.medium,
    },
    STOPPED_FOLLOWING: {
      label: "Stopped following",
      icon: "eye-off",
      color: colors.gray.medium,
    },
    INSTANCE_CANCELLED: {
      label: "Cancelled",
      icon: "x-circle",
      color: colors.red.medium,
    },
    SERIES_ENDED: {
      label: "Series Ended",
      icon: "stop-circle",
      color: colors.gray.medium,
    },
    SERIES_PAUSED: {
      label: "Series Paused",
      icon: "pause-circle",
      color: colors.yellow.medium,
    },
    SERIES_RESUMED: {
      label: "Series Resumed",
      icon: "play-circle",
      color: colors.green.medium,
    },
    SCHEDULE_UPDATED: {
      label: "Schedule Updated",
      icon: "calendar",
      color: colors.blue.medium,
    },
    FORM_COMPLETED: {
      label: "Form Completed",
      icon: "clipboard",
      color: colors.green.medium,
    },
    FORM_EDITED: {
      label: "Form Edited",
      icon: "clipboard",
      color: colors.gray.medium,
    },
    FORM_FIELD_ADDED: {
      label: "Form Field Added",
      icon: "plus-square",
      color: colors.blue.medium,
    },
    FORM_FIELD_UPDATED: {
      label: "Form Field Updated",
      icon: "edit",
      color: colors.gray.medium,
    },
    FORM_FIELD_DELETED: {
      label: "Form Field Deleted",
      icon: "minus-square",
      color: colors.red.medium,
    },
    COMPLETION_DETAILS: {
      label: "Completed",
      icon: "check-circle",
      color: colors.green.medium,
    },
    REPORT_CREATED: {
      label: "Report Created",
      icon: "file-plus",
      color: colors.blue.medium,
    },
    REPORT_UPDATED: {
      label: "Report Updated",
      icon: "file-text",
      color: colors.blue.medium,
    },
    REPORT_DELETED: {
      label: "Report Deleted",
      icon: "file-minus",
      color: colors.gray.medium,
    },
    CONVERTED_FROM_PIN: {
      label: "Converted from Pin",
      icon: "shield",
      color: colors.red.medium,
    },
    CONVERTED_TO_INCIDENT: {
      label: "Converted to Incident",
      icon: "shield",
      color: colors.red.medium,
    },
    INCIDENT_REPORT_UPDATED: {
      label: "Incident Report Updated",
      icon: "file-text",
      color: colors.blue.medium,
    },
    CLOSED: {
      label: "Closed",
      icon: "check-circle",
      color: colors.green.medium,
    },
  };
}

export function getActionInfo(action: string, colors: ColorPalette) {
  const actionInfoMap = getActionInfoMap(colors);
  return (
    actionInfoMap[action] || {
      label: action
        .replace(/_/g, " ")
        .replace(/\b\w/g, (c: string) => c.toUpperCase()),
      icon: "circle",
      color: colors.gray.medium,
    }
  );
}

function getStatusConfig(status: string, colors: ColorPalette) {
  const pinConfig =
    STATUS_OPTIONS_MAP[status as keyof typeof STATUS_OPTIONS_MAP];
  if (pinConfig) return pinConfig;

  const incidentConfig =
    getIncidentStatusConfig(colors)[
      status as keyof ReturnType<typeof getIncidentStatusConfig>
    ];
  if (incidentConfig) return incidentConfig;

  return {
    label: status
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c: string) => c.toUpperCase()),
    icon: "circle",
    color: colors.gray.medium,
    textColor: colors.gray.medium,
  };
}

function formatShortDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

function renderDetails(msg: MessageWithCustomData, colors: ColorPalette) {
  const styles = createStyles(colors);
  const {
    logAction,
    oldStatus,
    newStatus,
    oldTitle,
    newTitle,
    oldDescription,
    newDescription,
    oldDueDateTime,
    newDueDateTime,
    checklistItemText,
    checklistItemDone,
    followerNames,
    equipmentName,
    oldLocationName,
    newLocationName,
    oldAssigneeName,
    newAssigneeName,
    oldDepartmentName,
    newDepartmentName,
    reportNumber,
    noteContent,
    timeSpentMinutes,
    metadata,
  } = msg;

  if (logAction === "STATUS_CHANGED" && oldStatus && newStatus) {
    const oldConfig = getStatusConfig(oldStatus, colors);
    const newConfig = getStatusConfig(newStatus, colors);
    return (
      <View style={styles.statusChangeRow}>
        <Feather
          name={(oldConfig.icon as any) || "circle"}
          size={10}
          color={oldConfig.textColor}
        />
        <Text style={[styles.statusText, { color: oldConfig.textColor }]}>
          {oldConfig.label}
        </Text>
        <Feather name="chevron-right" size={10} color={colors.gray.medium} />
        <Feather
          name={(newConfig.icon as any) || "circle"}
          size={10}
          color={newConfig.textColor}
        />
        <Text style={[styles.statusText, { color: newConfig.textColor }]}>
          {newConfig.label}
        </Text>
      </View>
    );
  }

  if (logAction === "EDITED") {
    const titleChanged = oldTitle && newTitle && oldTitle !== newTitle;
    const descChanged =
      oldDescription !== undefined || newDescription !== undefined;
    if (!titleChanged && !descChanged) return null;
    return (
      <View style={styles.editedChanges}>
        {titleChanged && (
          <View style={styles.changeSection}>
            <Text style={styles.changeLabel}>Title</Text>
            <View style={styles.detailRow}>
              <Text style={styles.crossedOut}>{oldTitle}</Text>
              <Feather
                name="chevron-right"
                size={10}
                color={colors.gray.medium}
              />
              <Text style={styles.textChangeNew}>{newTitle}</Text>
            </View>
          </View>
        )}
        {descChanged && (
          <View style={styles.changeSection}>
            <Text style={styles.changeLabel}>Description</Text>
            <View style={styles.descriptionChange}>
              {oldDescription ? (
                <Text style={styles.crossedOut}>{oldDescription}</Text>
              ) : null}
              {newDescription ? (
                <Text style={styles.textChangeNew}>{newDescription}</Text>
              ) : null}
            </View>
          </View>
        )}
      </View>
    );
  }

  if (logAction === "DUE_DATE_UPDATED") {
    const oldDate = oldDueDateTime
      ? formatShortDate(oldDueDateTime)
      : "Not Set";
    const newDate = newDueDateTime
      ? formatShortDate(newDueDateTime)
      : "Not Set";
    return (
      <Text style={styles.subtleText}>
        <Text style={styles.crossedOut}>{oldDate}</Text>
        <Text style={styles.arrowText}> → </Text>
        <Text style={styles.textChangeNew}>{newDate}</Text>
      </Text>
    );
  }

  if (
    logAction === "CHECKLIST_ITEM_ADDED" ||
    logAction === "CHECKLIST_ITEM_UPDATED" ||
    logAction === "CHECKLIST_ITEM_REMOVED"
  ) {
    if (!checklistItemText) return null;
    return (
      <View style={styles.detailRow}>
        {logAction === "CHECKLIST_ITEM_UPDATED" &&
          checklistItemDone !== undefined && (
            <Feather
              name={checklistItemDone ? "check-square" : "square"}
              size={10}
              color={
                checklistItemDone ? colors.green.medium : colors.gray.medium
              }
            />
          )}
        <Text style={styles.subtleText}>{checklistItemText}</Text>
      </View>
    );
  }

  if (
    (logAction === "FOLLOWERS_ADDED" ||
      logAction === "FOLLOWERS_REMOVED" ||
      logAction === "STARTED_FOLLOWING" ||
      logAction === "STOPPED_FOLLOWING") &&
    followerNames &&
    followerNames.length > 0
  ) {
    const isRemoved =
      logAction === "FOLLOWERS_REMOVED" || logAction === "STOPPED_FOLLOWING";
    return (
      <Text style={[styles.subtleText, isRemoved && styles.removedText]}>
        {followerNames.join(", ")}
      </Text>
    );
  }

  if (logAction === "LOCATION_UPDATED") {
    const oldLoc = oldLocationName || "Not Set";
    const newLoc = newLocationName || "Not Set";
    return (
      <Text style={styles.subtleText}>
        <Text style={styles.crossedOut}>{oldLoc}</Text>
        <Text style={styles.arrowText}> → </Text>
        <Text style={styles.textChangeNew}>{newLoc}</Text>
      </Text>
    );
  }

  if (
    (logAction === "EQUIPMENT_LINKED" || logAction === "EQUIPMENT_REMOVED") &&
    equipmentName
  ) {
    const isRemoved = logAction === "EQUIPMENT_REMOVED";
    return (
      <Text style={[styles.subtleText, isRemoved && styles.removedText]}>
        {equipmentName}
      </Text>
    );
  }

  if (
    logAction === "REASSIGNED" ||
    logAction === "ASSIGNED" ||
    logAction === "UNASSIGNED"
  ) {
    const oldName = oldAssigneeName || oldDepartmentName || "Unassigned";
    const newName = newAssigneeName || newDepartmentName || "Unassigned";

    return (
      <Text style={styles.subtleText}>
        <Text style={styles.crossedOut}>{oldName}</Text>
        <Text style={styles.arrowText}> → </Text>
        <Text style={styles.textChangeNew}>{newName}</Text>
      </Text>
    );
  }

  if (logAction === "INSTANCE_CANCELLED") {
    const reason = (metadata as Record<string, unknown>)?.reason as
      | string
      | undefined;
    if (!reason) return null;
    return <Text style={styles.subtleText}>{reason}</Text>;
  }

  if (logAction === "COMPLETION_DETAILS" || logAction === "CLOSED") {
    const hasDetails =
      noteContent ||
      (timeSpentMinutes !== undefined && timeSpentMinutes !== null);
    if (!hasDetails) return null;
    return (
      <View style={styles.completionDetails}>
        {noteContent ? (
          <Text style={styles.completionNote} numberOfLines={3}>
            {noteContent}
          </Text>
        ) : null}
        {timeSpentMinutes !== undefined && timeSpentMinutes !== null ? (
          <View style={styles.completionTimeRow}>
            <Feather name="clock" size={10} color={colors.green.medium} />
            <Text style={styles.completionTimeText}>
              {formatTimeSpent(timeSpentMinutes)}
            </Text>
          </View>
        ) : null}
      </View>
    );
  }

  if (
    (logAction === "REPORT_CREATED" ||
      logAction === "REPORT_UPDATED" ||
      logAction === "REPORT_DELETED") &&
    reportNumber
  ) {
    return <Text style={styles.subtleText}>Report #{reportNumber}</Text>;
  }

  return null;
}

function renderScopeBadge(
  metadata: Record<string, unknown> | undefined,
  colors: ColorPalette,
) {
  if (!metadata?.updateScope) return null;
  const styles = createStyles(colors);

  const isThisAndFuture = metadata.updateScope === "this_and_future";

  return (
    <View
      style={[
        styles.scopeBadge,
        {
          backgroundColor: isThisAndFuture
            ? colors.purple.light
            : colors.blue.lightest,
          borderColor:
            (isThisAndFuture ? colors.purple.medium : colors.blue.medium) +
            "20",
        },
      ]}
    >
      <Feather
        name={isThisAndFuture ? "repeat" : "file"}
        size={7}
        color={isThisAndFuture ? colors.purple.medium : colors.blue.medium}
      />
      <Text
        style={[
          styles.scopeText,
          {
            color: isThisAndFuture ? colors.purple.medium : colors.blue.medium,
          },
        ]}
      >
        {isThisAndFuture ? "This & future" : "This only"}
      </Text>
    </View>
  );
}

function ActivityLogSystemMessage({ message }: ActivityLogSystemMessageProps) {
  const themeColors = useThemeColors();
  const styles = createStyles(themeColors);
  const msg = message as unknown as MessageWithCustomData;

  if (!msg.isActivityLog) {
    return null;
  }

  const actionInfo = getActionInfo(msg.logAction || "CREATED", themeColors);
  let timeString = "";
  if (msg.created_at) {
    try {
      const d = new Date(msg.created_at as string);
      if (!isNaN(d.getTime())) {
        const datePart = formatMonthAndDay(d);
        const timePart = formatHourAndMinute(d);
        timeString =
          datePart && timePart
            ? `${datePart}, ${timePart}`
            : datePart || timePart || "";
      }
    } catch {
      // ignore invalid date
    }
  }
  const performerName = msg.isSystemAction
    ? "System"
    : msg.performerName || "Unknown";
  const details = renderDetails(msg, themeColors);
  const scopeBadge = renderScopeBadge(msg.metadata, themeColors);

  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        <View style={styles.content}>
          <View style={styles.metaRow}>
            <Text
              style={[styles.metaText, { color: themeColors.ui.textSecondary }]}
            >
              {performerName} · {timeString}
            </Text>
            <View
              style={[
                styles.dividerLine,
                { backgroundColor: themeColors.ui.textSecondary },
              ]}
            />
          </View>
          <View style={styles.headerRow}>
            <Text style={[styles.actionLabel, { color: actionInfo.color }]}>
              {actionInfo.label}
            </Text>
            {scopeBadge}
          </View>
          {details}
        </View>
      </View>
    </View>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    wrapper: {
      width: "100%",
      paddingHorizontal: 20,
      marginTop: 8,
      marginBottom: 8,
    },
    metaRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginBottom: 2,
    },
    dividerLine: {
      flex: 1,
      height: 1,
      opacity: 0.3,
    },
    metaText: {
      fontSize: 10,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    content: {
      flex: 1,
      paddingLeft: 10,
      paddingBottom: 2,
      gap: 2,
    },
    headerRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      flexWrap: "wrap",
    },
    actionLabel: {
      fontSize: 12,
      fontWeight: "600",
    },
    scopeBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 2,
      paddingHorizontal: 4,
      paddingVertical: 1,
      borderRadius: 3,
      borderWidth: 1,
    },
    scopeText: {
      fontSize: 8,
      fontWeight: "500",
    },
    statusChangeRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      flexWrap: "wrap",
    },
    statusText: {
      fontSize: 11,
      fontWeight: "500",
    },
    subtleText: {
      fontSize: 11,
      color: colors.gray.medium,
    },
    arrowText: {
      fontSize: 11,
      color: colors.gray.medium,
    },
    detailRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      gap: 4,
    },
    removedText: {
      textDecorationLine: "line-through",
    },
    textChangeNew: {
      fontSize: 11,
      color: colors.gray.dark,
      fontWeight: "600",
    },
    crossedOut: {
      fontSize: 11,
      color: colors.gray.medium,
      textDecorationLine: "line-through",
    },
    completionDetails: {
      gap: 2,
    },
    completionNote: {
      fontSize: 11,
      color: colors.gray.dark,
      lineHeight: 15,
    },
    completionTimeRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 3,
    },
    completionTimeText: {
      fontSize: 10,
      fontWeight: "500",
      color: colors.green.medium,
    },
    editedChanges: {
      gap: 3,
    },
    changeSection: {
      gap: 1,
    },
    changeLabel: {
      fontSize: 9,
      fontWeight: "600",
      color: colors.gray.medium,
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },
    descriptionChange: {
      gap: 2,
    },
  });

export default ActivityLogSystemMessage;
