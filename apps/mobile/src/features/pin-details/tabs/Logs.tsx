import { Feather } from "@expo/vector-icons";
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import React, { useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";

import type { PinLog, PinLogAction } from "@pin/contracts/entities";
import type { ColorPalette } from "shared/colors";
import { Spinner, TimeStampBadge } from "shared/components";
import DepartmentIcon from "shared/components/Departments/DepartmentIcon";
import { MediaGallery } from "shared/components/Images";
import UserAvatar from "shared/components/people/UserAvatar";
import { formatDate } from "shared/utils";
import { getFullName } from "shared/utils/name";
import { formatTimeSpent } from "shared/utils/timeUtils";
import { STATUS_OPTIONS_MAP } from "src/constants";
import { usePinLogs } from "src/hooks/pins";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useTimezone } from "src/stores/tenantStore";

dayjs.extend(utc);
dayjs.extend(timezone);

const getActionInfo = (action: PinLogAction, Colors: ColorPalette) => {
  switch (action) {
    case "CREATED":
      return {
        label: "Pin Created",
        icon: "plus-circle",
        color: Colors.blue.medium,
      };
    case "FOLLOWERS_ADDED":
      return {
        label: "Added followers",
        icon: "user-plus",
        color: Colors.blue.medium,
      };
    case "FOLLOWERS_REMOVED":
      return {
        label: "Removed followers",
        icon: "user-minus",
        color: Colors.ui.textMuted,
      };
    case "STARTED_FOLLOWING":
      return {
        label: "Started following",
        icon: "eye",
        color: Colors.blue.medium,
      };
    case "STOPPED_FOLLOWING":
      return {
        label: "Stopped following",
        icon: "eye-off",
        color: Colors.ui.textMuted,
      };
    case "ASSIGNED":
      return {
        label: "Pin Assigned",
        icon: "user-check",
        color: Colors.blue.medium,
      };
    case "UNASSIGNED":
      return {
        label: "Unassigned",
        icon: "user-x",
        color: Colors.ui.textMuted,
      };
    case "REASSIGNED":
      return { label: "Reassigned", icon: "users", color: Colors.blue.medium };
    case "STATUS_CHANGED":
      return {
        label: "Status Changed",
        icon: "refresh-cw",
        color: Colors.blue.medium,
      };
    case "DUE_DATE_UPDATED":
      return {
        label: "Due Date Changed",
        icon: "calendar",
        color: Colors.yellow.medium,
      };
    case "DEPARTMENT_UPDATED":
      return {
        label: "Department Updated",
        icon: "briefcase",
        color: Colors.yellow.medium,
      };
    case "LOCATION_UPDATED":
      return {
        label: "Location Changed",
        icon: "map-pin",
        color: Colors.blue.medium,
      };
    case "EDITED":
      return {
        label: "Details Edited",
        icon: "edit-2",
        color: Colors.blue.medium,
      };
    case "EQUIPMENT_LINKED":
      return {
        label: "Equipment Linked",
        icon: "tool",
        color: Colors.orange.medium,
      };
    case "EQUIPMENT_REMOVED":
      return {
        label: "Equipment Removed",
        icon: "tool",
        color: Colors.red.medium,
      };
    case "URGENT_ENABLED":
      return {
        label: "Marked High Priority",
        icon: "alert-circle",
        color: Colors.red.medium,
      };
    case "URGENT_DISABLED":
      return {
        label: "Unmarked High Priority",
        icon: "alert-circle",
        color: Colors.ui.textMuted,
      };
    case "SCHEDULE_UPDATED":
      return {
        label: "Schedule Updated",
        icon: "clock",
        color: Colors.purple.medium,
      };
    case "SERIES_ENDED":
      return {
        label: "Series Ended",
        icon: "x-circle",
        color: Colors.red.medium,
      };
    case "SERIES_PAUSED":
      return {
        label: "Series Paused",
        icon: "pause-circle",
        color: Colors.yellow.medium,
      };
    case "SERIES_RESUMED":
      return {
        label: "Series Resumed",
        icon: "play-circle",
        color: Colors.green.medium,
      };
    case "INSTANCE_CANCELLED":
      return {
        label: "Instance Cancelled",
        icon: "x-circle",
        color: Colors.red.medium,
      };
    case "CHECKLIST_ITEM_ADDED":
      return {
        label: "Checklist Updated",
        icon: "check-square",
        color: Colors.green.medium,
      };
    case "CHECKLIST_ITEM_UPDATED":
      return {
        label: "Checklist Updated",
        icon: "check-square",
        color: Colors.blue.medium,
      };
    case "CHECKLIST_ITEM_REMOVED":
      return {
        label: "Checklist Item Removed",
        icon: "minus-square",
        color: Colors.red.medium,
      };
    case "FORM_FIELD_ADDED":
      return {
        label: "Form Field Added",
        icon: "plus-square",
        color: Colors.green.medium,
      };
    case "FORM_FIELD_UPDATED":
      return {
        label: "Form Field Updated",
        icon: "edit-3",
        color: Colors.blue.medium,
      };
    case "FORM_FIELD_DELETED":
      return {
        label: "Form Field Deleted",
        icon: "minus-square",
        color: Colors.red.medium,
      };
    case "FORM_COMPLETED":
      return {
        label: "Form Completed",
        icon: "file-text",
        color: Colors.green.medium,
      };
    case "FORM_EDITED":
      return {
        label: "Form Edited",
        icon: "edit-3",
        color: Colors.blue.medium,
      };
    case "CONVERTED_TO_INCIDENT":
      return {
        label: "Converted to Incident",
        icon: "alert-triangle",
        color: Colors.red.medium,
      };
    case "COMPLETION_DETAILS":
      return {
        label: "Completion Details",
        icon: "check-circle",
        color: Colors.green.medium,
      };
    default:
      return { label: action, icon: "activity", color: Colors.ui.textMuted };
  }
};

const renderScopeBadge = (metadata: any, Colors: ColorPalette) => {
  if (!metadata?.updateScope) return null;

  const isThisAndFuture = metadata.updateScope === "this_and_future";

  return (
    <View
      style={[
        styles.scopeBadge,
        {
          backgroundColor: isThisAndFuture
            ? Colors.purple.light
            : Colors.blue.lightest,
          borderColor:
            (isThisAndFuture ? Colors.purple.medium : Colors.blue.medium) +
            "20",
        },
      ]}
    >
      <Feather
        name={isThisAndFuture ? "repeat" : "file"}
        size={11}
        color={isThisAndFuture ? Colors.purple.medium : Colors.blue.medium}
      />
      <Text
        style={[
          styles.scopeText,
          {
            color: isThisAndFuture ? Colors.purple.medium : Colors.blue.medium,
          },
        ]}
      >
        {isThisAndFuture ? "This and future instances" : "This instance only"}
      </Text>
    </View>
  );
};

const renderDetails = (log: PinLog, timezone: string, Colors: ColorPalette) => {
  const { action } = log;

  if (action === "STATUS_CHANGED" || action === "INSTANCE_CANCELLED") {
    const oldStatus = log.oldStatus ? STATUS_OPTIONS_MAP[log.oldStatus] : null;
    const newStatus = log.newStatus ? STATUS_OPTIONS_MAP[log.newStatus] : null;

    return (
      <View>
        {oldStatus && newStatus && (
          <View style={styles.detailRow}>
            <View
              style={[styles.statusBadge, { backgroundColor: oldStatus.color }]}
            >
              <Feather
                name={(oldStatus.icon as any) || "circle"}
                size={12}
                color={oldStatus.textColor || Colors.ui.textMuted}
              />
              <Text
                style={[
                  styles.statusText,
                  { color: oldStatus.textColor || Colors.ui.textMuted },
                ]}
              >
                {oldStatus.label}
              </Text>
            </View>
            <Feather name="arrow-right" size={12} color={Colors.ui.textMuted} />
            <View
              style={[styles.statusBadge, { backgroundColor: newStatus.color }]}
            >
              <Feather
                name={(newStatus.icon as any) || "circle"}
                size={12}
                color={newStatus.textColor || Colors.ui.textMuted}
              />
              <Text
                style={[
                  styles.statusText,
                  { color: newStatus.textColor || Colors.ui.textMuted },
                ]}
              >
                {newStatus.label}
              </Text>
            </View>
          </View>
        )}
        {action === "INSTANCE_CANCELLED" && log.metadata?.reason && (
          <View style={[styles.detailRow, { marginTop: 8 }]}>
            <Text style={[styles.keyValue, { color: Colors.ui.textSecondary }]}>
              Reason:{" "}
            </Text>
            <View
              style={[
                styles.infoBadge,
                {
                  backgroundColor: Colors.ui.separator,
                  borderColor: Colors.ui.border,
                },
              ]}
            >
              <Text
                style={[styles.infoText, { color: Colors.ui.textSecondary }]}
              >
                {log.metadata.reason}
              </Text>
            </View>
          </View>
        )}
      </View>
    );
  }

  if (action === "DUE_DATE_UPDATED") {
    return (
      <View style={styles.detailRow}>
        <View
          style={[
            styles.dateBadge,
            {
              backgroundColor: Colors.ui.separator,
              borderColor: Colors.ui.border,
            },
          ]}
        >
          <Feather name="calendar" size={12} color={Colors.ui.textMuted} />
          <Text style={[styles.dateText, { color: Colors.ui.textSecondary }]}>
            {formatDate(log.oldDueDateTime) || "Not Set"}
          </Text>
        </View>
        <Feather name="arrow-right" size={12} color={Colors.ui.textMuted} />
        <View style={[styles.dateBadge, { backgroundColor: Colors.peach }]}>
          <Feather name="calendar" size={12} color={Colors.yellow.medium} />
          <Text style={[styles.dateText, { color: Colors.yellow.medium }]}>
            {formatDate(log.newDueDateTime) || "Not Set"}
          </Text>
        </View>
      </View>
    );
  }

  if (action === "LOCATION_UPDATED") {
    const oldLocationName = log.oldLocation?.name || "Not Set";
    const newLocationName = log.newLocation?.name || "Not Set";

    return (
      <View style={styles.detailRow}>
        <View
          style={[
            styles.locationBadge,
            {
              backgroundColor: Colors.ui.separator,
              borderColor: Colors.ui.border,
            },
          ]}
        >
          <Feather name="map-pin" size={12} color={Colors.ui.textMuted} />
          <Text
            style={[styles.locationText, { color: Colors.ui.textSecondary }]}
          >
            {oldLocationName}
          </Text>
        </View>
        <Feather name="arrow-right" size={12} color={Colors.ui.textMuted} />
        <View
          style={[
            styles.locationBadge,
            {
              backgroundColor: Colors.blue.lightest,
              borderColor: Colors.blue.medium + "20",
            },
          ]}
        >
          <Feather name="map-pin" size={12} color={Colors.blue.medium} />
          <Text style={[styles.locationText, { color: Colors.blue.medium }]}>
            {newLocationName}
          </Text>
        </View>
      </View>
    );
  }

  if (action === "EDITED") {
    return (
      <View>
        {log.oldTitle !== undefined && log.newTitle !== undefined && (
          <View>
            <View style={styles.detailRow}>
              <Feather name="type" size={12} color={Colors.ui.textMuted} />
              <Text
                style={[styles.keyValue, { color: Colors.ui.textSecondary }]}
              >
                Title
              </Text>
            </View>
            <View style={[styles.detailRow, { marginTop: 4 }]}>
              <Text
                style={[styles.textChangeOld, { color: Colors.ui.textMuted }]}
                numberOfLines={1}
              >
                {log.oldTitle}
              </Text>
              <Feather
                name="arrow-right"
                size={12}
                color={Colors.ui.textMuted}
              />
              <Text
                style={[
                  styles.textChangeNew,
                  { color: Colors.ui.textSecondary },
                ]}
                numberOfLines={1}
              >
                {log.newTitle}
              </Text>
            </View>
          </View>
        )}
        {log.oldDescription !== undefined &&
          log.newDescription !== undefined && (
            <View style={{ marginTop: log.oldTitle !== undefined ? 12 : 0 }}>
              <View style={styles.detailRow}>
                <Feather
                  name="align-left"
                  size={12}
                  color={Colors.ui.textMuted}
                />
                <Text
                  style={[styles.keyValue, { color: Colors.ui.textSecondary }]}
                >
                  Description
                </Text>
              </View>
              <View style={[styles.detailRow, { marginTop: 4 }]}>
                <Text
                  style={[styles.textChangeOld, { color: Colors.ui.textMuted }]}
                  numberOfLines={2}
                >
                  {log.oldDescription || "(empty)"}
                </Text>
                <Feather
                  name="arrow-right"
                  size={12}
                  color={Colors.ui.textMuted}
                />
                <Text
                  style={[
                    styles.textChangeNew,
                    { color: Colors.ui.textSecondary },
                  ]}
                  numberOfLines={2}
                >
                  {log.newDescription || "(empty)"}
                </Text>
              </View>
            </View>
          )}
      </View>
    );
  }

  if (
    (action === "FOLLOWERS_ADDED" || action === "FOLLOWERS_REMOVED") &&
    log.followers &&
    log.followers.length > 0
  ) {
    const isRemoved = action === "FOLLOWERS_REMOVED";
    return (
      <View style={styles.detailRow}>
        {log.followers.map(({ user }) => (
          <View
            key={user.id}
            style={[
              styles.followerBadge,
              {
                backgroundColor: Colors.ui.separator,
                borderColor: Colors.ui.border,
              },
              isRemoved && {
                backgroundColor: Colors.ui.textMuted + "20",
                borderColor: Colors.ui.textMuted + "20",
              },
            ]}
          >
            <UserAvatar user={user} size={20} textStyle={{ fontSize: 10 }} />
            <Text
              style={[
                styles.followerName,
                { color: Colors.ui.textSecondary },
                isRemoved && { color: Colors.ui.textMuted },
              ]}
            >
              {getFullName(user)}
            </Text>
          </View>
        ))}
      </View>
    );
  }

  if (action === "STARTED_FOLLOWING" || action === "STOPPED_FOLLOWING") {
    return null;
  }

  if (action === "REASSIGNED") {
    const oldName = log.oldAssignee
      ? getFullName(log.oldAssignee)
      : log.oldDepartment?.name || "Unassigned";
    const newName = log.newAssignee
      ? getFullName(log.newAssignee)
      : log.newDepartment?.name || "Unassigned";

    return (
      <View style={styles.detailRow}>
        <View
          style={[
            styles.assigneeBadge,
            {
              backgroundColor: Colors.ui.separator,
              borderColor: Colors.ui.border,
            },
          ]}
        >
          {log.oldAssignee ? (
            <UserAvatar
              user={log.oldAssignee as any}
              size={20}
              textStyle={{ fontSize: 10 }}
            />
          ) : log.oldDepartment ? (
            <DepartmentIcon
              department={log.oldDepartment}
              containerSize={20}
              size={12}
            />
          ) : null}
          <Text
            style={[styles.assigneeName, { color: Colors.ui.textSecondary }]}
          >
            {oldName}
          </Text>
        </View>
        <Feather name="arrow-right" size={12} color={Colors.ui.textMuted} />
        <View
          style={[
            styles.assigneeBadge,
            {
              backgroundColor: Colors.ui.separator,
              borderColor: Colors.ui.border,
            },
          ]}
        >
          {log.newAssignee ? (
            <UserAvatar
              user={log.newAssignee as any}
              size={20}
              textStyle={{ fontSize: 10 }}
            />
          ) : log.newDepartment ? (
            <DepartmentIcon
              department={log.newDepartment}
              containerSize={20}
              size={12}
            />
          ) : null}
          <Text
            style={[styles.assigneeName, { color: Colors.ui.textSecondary }]}
          >
            {newName}
          </Text>
        </View>
      </View>
    );
  }

  if (
    (action === "CHECKLIST_ITEM_ADDED" ||
      action === "CHECKLIST_ITEM_UPDATED" ||
      action === "CHECKLIST_ITEM_REMOVED") &&
    log.checklistItemText
  ) {
    const isCompleted = log.checklistItemDone;
    return (
      <View style={styles.detailRow}>
        <View
          style={[
            styles.checklistBadge,
            {
              backgroundColor: Colors.ui.separator,
              borderColor: Colors.ui.border,
            },
            isCompleted && { backgroundColor: Colors.green.light },
          ]}
        >
          <Feather
            name={isCompleted ? "check-square" : "square"}
            size={12}
            color={isCompleted ? Colors.green.medium : Colors.ui.textMuted}
          />
          <Text
            style={[
              styles.checklistText,
              { color: Colors.ui.textSecondary },
              isCompleted && {
                color: Colors.green.medium,
                textDecorationLine: "line-through",
              },
            ]}
          >
            {log.checklistItemText}
          </Text>
        </View>
      </View>
    );
  }

  if (
    (action === "EQUIPMENT_LINKED" || action === "EQUIPMENT_REMOVED") &&
    log.newEquipment
  ) {
    const isRemoved = action === "EQUIPMENT_REMOVED";
    return (
      <View style={styles.detailRow}>
        <View
          style={[
            styles.equipmentBadge,
            {
              backgroundColor: Colors.orange.light,
              borderColor: Colors.orange.medium + "20",
            },
            isRemoved && {
              backgroundColor: Colors.red.light,
              borderColor: Colors.red.medium + "20",
            },
          ]}
        >
          <Feather
            name="tool"
            size={12}
            color={isRemoved ? Colors.red.medium : Colors.orange.medium}
          />
          <Text
            style={[
              styles.equipmentName,
              { color: Colors.orange.medium },
              isRemoved && { color: Colors.red.medium },
            ]}
          >
            {log.newEquipment.name}
          </Text>
        </View>
      </View>
    );
  }

  if (action === "SERIES_ENDED" && log.metadata) {
    const formatEndType = (endType: string) => {
      switch (endType) {
        case "immediately":
          return "End immediately";
        case "specific_date":
          return "End after date";
        case "occurrences":
          return "End after occurrences";
        default:
          return endType;
      }
    };

    return (
      <View>
        {log.metadata.endType && (
          <View style={styles.detailRow}>
            <Text style={[styles.keyValue, { color: Colors.ui.textSecondary }]}>
              End Type:{" "}
            </Text>
            <View
              style={[
                styles.infoBadge,
                {
                  backgroundColor: Colors.ui.separator,
                  borderColor: Colors.ui.border,
                },
              ]}
            >
              <Text
                style={[styles.infoText, { color: Colors.ui.textSecondary }]}
              >
                {formatEndType(log.metadata.endType)}
              </Text>
            </View>
          </View>
        )}
        {log.metadata.endDateTime && !log.metadata.occurrencesCount && (
          <View style={[styles.detailRow, { marginTop: 8 }]}>
            <Text style={[styles.keyValue, { color: Colors.ui.textSecondary }]}>
              End Date:{" "}
            </Text>
            <View
              style={[
                styles.dateBadge,
                {
                  backgroundColor: Colors.ui.separator,
                  borderColor: Colors.ui.border,
                },
              ]}
            >
              <Feather name="calendar" size={12} color={Colors.ui.textMuted} />
              <Text
                style={[styles.dateText, { color: Colors.ui.textSecondary }]}
              >
                {formatDate(log.metadata.endDateTime)}
              </Text>
            </View>
          </View>
        )}
        {log.metadata.occurrencesCount && (
          <View style={[styles.detailRow, { marginTop: 8 }]}>
            <Text style={[styles.keyValue, { color: Colors.ui.textSecondary }]}>
              Occurrences:{" "}
            </Text>
            <View
              style={[
                styles.infoBadge,
                {
                  backgroundColor: Colors.ui.separator,
                  borderColor: Colors.ui.border,
                },
              ]}
            >
              <Text
                style={[styles.infoText, { color: Colors.ui.textSecondary }]}
              >
                {log.metadata.occurrencesCount}
              </Text>
            </View>
          </View>
        )}
      </View>
    );
  }

  if (action === "SCHEDULE_UPDATED" && log.metadata) {
    const formatTimeOfDay = (timeOfDay: string, tz: string) => {
      const today = dayjs().format("YYYY-MM-DD");
      const zonedTime = dayjs.tz(`${today} ${timeOfDay}`, tz);
      const localTime = zonedTime.local();
      return localTime.format("h:mm A");
    };

    const formatDueDate = (isoDate: string) => {
      const date = new Date(isoDate);
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
    };

    const {
      oldTimeOfDay,
      newTimeOfDay,
      frequency,
      dayOfWeek,
      newDayOfWeek,
      oldDueDate,
      newDueDate,
      daysToComplete,
    } = log.metadata;

    const frequencyDisplay =
      frequency === "DAILY"
        ? "Daily"
        : frequency === "WEEKLY"
          ? "Weekly"
          : frequency === "BIWEEKLY"
            ? "Biweekly"
            : frequency === "MONTHLY"
              ? "Monthly"
              : frequency === "EVERY_3_MONTHS"
                ? "Every 3 Months"
                : frequency === "EVERY_6_MONTHS"
                  ? "Every 6 Months"
                  : frequency === "YEARLY"
                    ? "Yearly"
                    : frequency;

    let oldScheduleText: string;
    let newScheduleText: string;
    let showCreationInfo = false;

    if (frequency === "WEEKLY" || frequency === "BIWEEKLY") {
      const dayMap: Record<string, string> = {
        Sun: "Sundays",
        Mon: "Mondays",
        Tue: "Tuesdays",
        Wed: "Wednesdays",
        Thu: "Thursdays",
        Fri: "Fridays",
        Sat: "Saturdays",
      };

      if (oldDueDate && newDueDate) {
        oldScheduleText = `Due ${formatDueDate(oldDueDate)}`;
        newScheduleText = `Due ${formatDueDate(newDueDate)}`;
        showCreationInfo = true;
      } else {
        oldScheduleText = `${frequencyDisplay} on ${dayMap[dayOfWeek] || dayOfWeek}`;
        newScheduleText = `${frequencyDisplay} on ${dayMap[newDayOfWeek || dayOfWeek] || newDayOfWeek || dayOfWeek}`;
      }
    } else if (
      frequency === "MONTHLY" ||
      frequency === "EVERY_3_MONTHS" ||
      frequency === "EVERY_6_MONTHS" ||
      frequency === "YEARLY"
    ) {
      if (oldDueDate && newDueDate) {
        oldScheduleText = `Due ${formatDueDate(oldDueDate)}`;
        newScheduleText = `Due ${formatDueDate(newDueDate)}`;
        showCreationInfo = true;
      } else {
        oldScheduleText = frequencyDisplay;
        newScheduleText = frequencyDisplay;
      }
    } else {
      oldScheduleText = `${frequencyDisplay} at ${formatTimeOfDay(oldTimeOfDay, timezone)}`;
      newScheduleText = `${frequencyDisplay} at ${formatTimeOfDay(newTimeOfDay, timezone)}`;
    }

    const getCreationInfoText = () => {
      if (daysToComplete === undefined || daysToComplete === null) return null;
      if (daysToComplete === 0) return "Due same day as creation";
      if (daysToComplete === 1) return "Due 1 day after creation";
      return `Due ${daysToComplete} days after creation`;
    };

    const creationInfoText = getCreationInfoText();

    return (
      <View>
        <View style={styles.detailRow}>
          <View
            style={[
              styles.scheduleBadge,
              {
                backgroundColor: Colors.ui.separator,
                borderColor: Colors.ui.border,
              },
            ]}
          >
            <Feather name="clock" size={12} color={Colors.ui.textMuted} />
            <Text
              style={[styles.scheduleText, { color: Colors.ui.textSecondary }]}
            >
              {oldScheduleText}
            </Text>
          </View>
          <Feather name="arrow-right" size={12} color={Colors.ui.textMuted} />
          <View
            style={[
              styles.scheduleBadge,
              {
                backgroundColor: Colors.blue.lightest,
                borderColor: Colors.blue.medium + "20",
              },
            ]}
          >
            <Feather name="clock" size={12} color={Colors.blue.medium} />
            <Text style={[styles.scheduleText, { color: Colors.blue.medium }]}>
              {newScheduleText}
            </Text>
          </View>
        </View>
        {showCreationInfo && creationInfoText && (
          <View style={styles.creationInfoRow}>
            <Feather name="calendar" size={11} color={Colors.ui.textMuted} />
            <Text
              style={[styles.creationInfoText, { color: Colors.ui.textMuted }]}
            >
              {creationInfoText}
            </Text>
          </View>
        )}
      </View>
    );
  }

  if (action === "FORM_FIELD_ADDED" && log.metadata?.formFieldName) {
    const isRequired = log.metadata.formFieldRequired;
    return (
      <View style={styles.detailRow}>
        <View
          style={[
            styles.formFieldBadge,
            { backgroundColor: Colors.green.light },
          ]}
        >
          <Feather
            name={isRequired ? "check-square" : "square"}
            size={12}
            color={Colors.green.medium}
          />
          <Text style={[styles.formFieldText, { color: Colors.green.medium }]}>
            {log.metadata.formFieldName}
          </Text>
        </View>
      </View>
    );
  }

  if (action === "FORM_FIELD_UPDATED" && log.metadata) {
    const { oldName, newName, oldRequired, newRequired } = log.metadata;
    const nameChanged = oldName !== newName;
    const requiredChanged = oldRequired !== newRequired;

    return (
      <View style={styles.formDataContainer}>
        {nameChanged && (
          <View style={styles.formChangeItem}>
            <Text
              style={[
                styles.formChangeFieldName,
                { color: Colors.ui.textSecondary },
              ]}
            >
              Name
            </Text>
            <View style={styles.formChangeValueRow}>
              <Text
                style={[
                  styles.formChangeOldValue,
                  { color: Colors.ui.textMuted },
                ]}
              >
                {oldName}
              </Text>
              <Feather
                name="arrow-right"
                size={12}
                color={Colors.ui.textMuted}
              />
              <Text
                style={[styles.formChangeNewValue, { color: Colors.ui.text }]}
              >
                {newName}
              </Text>
            </View>
          </View>
        )}
        {requiredChanged && (
          <View style={styles.formChangeItem}>
            <Text
              style={[
                styles.formChangeFieldName,
                { color: Colors.ui.textSecondary },
              ]}
            >
              Required
            </Text>
            <View style={styles.formChangeValueRow}>
              <Feather
                name={oldRequired ? "check-square" : "square"}
                size={12}
                color={Colors.ui.textMuted}
              />
              <Feather
                name="arrow-right"
                size={12}
                color={Colors.ui.textMuted}
              />
              <Feather
                name={newRequired ? "check-square" : "square"}
                size={12}
                color={Colors.blue.medium}
              />
            </View>
          </View>
        )}
      </View>
    );
  }

  if (action === "FORM_FIELD_DELETED" && log.metadata?.formFieldName) {
    const isRequired = log.metadata.formFieldRequired;
    return (
      <View style={styles.detailRow}>
        <View
          style={[styles.formFieldBadge, { backgroundColor: Colors.red.light }]}
        >
          <Feather
            name={isRequired ? "check-square" : "square"}
            size={12}
            color={Colors.red.medium}
          />
          <Text style={[styles.formFieldText, { color: Colors.red.medium }]}>
            {log.metadata.formFieldName}
          </Text>
        </View>
      </View>
    );
  }

  if (action === "FORM_COMPLETED" && log.metadata?.formData) {
    const formData = log.metadata.formData as Array<{
      fieldName: string;
      value: string;
      required: boolean;
    }>;

    return (
      <View style={styles.formDataContainer}>
        {formData.map((item, index) => (
          <View key={index} style={styles.formDataRow}>
            <Text
              style={[styles.formDataLabel, { color: Colors.ui.textSecondary }]}
            >
              {item.fieldName}:
            </Text>
            <Text style={[styles.formDataValue, { color: Colors.ui.text }]}>
              {item.value}
            </Text>
          </View>
        ))}
      </View>
    );
  }

  if (action === "FORM_EDITED" && log.metadata?.changes) {
    const changes = log.metadata.changes as Array<{
      fieldName: string;
      oldValue?: string;
      newValue: string;
    }>;

    return (
      <View style={styles.formDataContainer}>
        {changes.map((change, index) => {
          const isNewField = change.oldValue === "(new)";
          const isCleared = change.newValue === "(cleared)";

          return (
            <View key={index} style={styles.formChangeItem}>
              <Text
                style={[
                  styles.formChangeFieldName,
                  { color: Colors.ui.textSecondary },
                ]}
              >
                {change.fieldName}
              </Text>
              <View style={styles.formChangeValueRow}>
                {isNewField ? (
                  <>
                    <Text
                      style={[
                        styles.formChangeNewLabel,
                        { color: Colors.green.medium },
                      ]}
                    >
                      Added:{" "}
                    </Text>
                    <Text
                      style={[
                        styles.formChangeNewValue,
                        { color: Colors.ui.text },
                      ]}
                    >
                      {change.newValue}
                    </Text>
                  </>
                ) : isCleared ? (
                  <>
                    <Text
                      style={[
                        styles.formChangeOldValue,
                        { color: Colors.ui.textMuted },
                      ]}
                    >
                      {change.oldValue}
                    </Text>
                    <Feather
                      name="arrow-right"
                      size={12}
                      color={Colors.ui.textMuted}
                    />
                    <Text
                      style={[
                        styles.formChangeClearedValue,
                        { color: Colors.ui.textMuted },
                      ]}
                    >
                      cleared
                    </Text>
                  </>
                ) : (
                  <>
                    <Text
                      style={[
                        styles.formChangeOldValue,
                        { color: Colors.ui.textMuted },
                      ]}
                    >
                      {change.oldValue}
                    </Text>
                    <Feather
                      name="arrow-right"
                      size={12}
                      color={Colors.ui.textMuted}
                    />
                    <Text
                      style={[
                        styles.formChangeNewValue,
                        { color: Colors.ui.text },
                      ]}
                    >
                      {change.newValue}
                    </Text>
                  </>
                )}
              </View>
            </View>
          );
        })}
      </View>
    );
  }

  if (action === "CONVERTED_TO_INCIDENT" && log.metadata?.incidentType) {
    const typeColors = {
      SECURITY: Colors.red.medium,
      SAFETY: Colors.orange.medium,
      MEDICAL: Colors.blue.medium,
    };
    const incidentType = log.metadata.incidentType as
      | "SECURITY"
      | "SAFETY"
      | "MEDICAL";
    const color = typeColors[incidentType] || Colors.red.medium;

    return (
      <View style={styles.detailRow}>
        <View
          style={[
            styles.incidentTypeBadge,
            { backgroundColor: color + "20", borderColor: color + "40" },
          ]}
        >
          <Feather name="alert-triangle" size={12} color={color} />
          <Text style={[styles.incidentTypeText, { color }]}>
            {incidentType}
          </Text>
        </View>
      </View>
    );
  }

  if (action === "COMPLETION_DETAILS" && log.metadata) {
    const { noteContent, timeSpentMinutes, media } = log.metadata;
    const hasAnyDetails =
      noteContent || timeSpentMinutes || (media && media.length > 0);

    return (
      <View style={styles.completionDetailsContainer}>
        {!hasAnyDetails && (
          <View
            style={[
              styles.completionEmptyState,
              {
                backgroundColor: Colors.ui.card,
                borderColor: Colors.green.light,
              },
            ]}
          >
            <Feather
              name="check-circle"
              size={16}
              color={Colors.green.medium}
            />
            <Text
              style={[
                styles.completionEmptyText,
                { color: Colors.green.medium },
              ]}
            >
              Marked complete
            </Text>
          </View>
        )}

        {noteContent && (
          <View
            style={[
              styles.completionNoteSection,
              {
                backgroundColor: Colors.ui.card,
                borderColor: Colors.green.light,
              },
            ]}
          >
            <Text
              style={[
                styles.completionNoteText,
                { color: Colors.ui.textSecondary },
              ]}
            >
              {noteContent}
            </Text>
          </View>
        )}

        {timeSpentMinutes !== undefined && timeSpentMinutes !== null && (
          <View
            style={[
              styles.completionTimeSection,
              {
                backgroundColor: Colors.ui.card,
                borderColor: Colors.green.light,
              },
            ]}
          >
            <Feather name="clock" size={14} color={Colors.green.medium} />
            <Text
              style={[
                styles.completionTimeText,
                { color: Colors.green.medium },
              ]}
            >
              Time to complete: {formatTimeSpent(timeSpentMinutes)}
            </Text>
          </View>
        )}

        {media && media.length > 0 && (
          <View style={styles.completionMediaSection}>
            <MediaGallery mediaItems={media} readOnly={true} />
          </View>
        )}
      </View>
    );
  }

  return null;
};

interface LogsPinScreenProps {
  pinId: string;
}

const LogsPinScreen = ({ pinId }: LogsPinScreenProps) => {
  const Colors = useThemeColors();
  const tz = useTimezone();
  const { pinLogs, isLoading, refetch } = usePinLogs(pinId);
  const [refreshing, setRefreshing] = useState(false);

  const sortedLogs = [...(pinLogs || [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  const onRefresh = async () => {
    try {
      setRefreshing(true);
      await refetch();
    } finally {
      setRefreshing(false);
    }
  };

  const renderLogItem = ({ item, index }: { item: PinLog; index: number }) => {
    const actionInfo = getActionInfo(item.action, Colors);
    const performerName = item.isSystemAction
      ? "System"
      : item.performedBy
        ? getFullName(item.performedBy)
        : "Unknown";
    const isCompletionDetails = item.action === "COMPLETION_DETAILS";

    return (
      <View style={styles.logItem}>
        <View style={styles.timeline}>
          <View
            style={[styles.iconContainer, { backgroundColor: Colors.ui.card }]}
          >
            <Feather
              name={(actionInfo.icon as any) || "circle"}
              size={16}
              color={actionInfo.color}
            />
          </View>
          {index < sortedLogs.length - 1 && (
            <View
              style={[styles.line, { backgroundColor: Colors.ui.border }]}
            />
          )}
        </View>

        <View
          style={[
            styles.logCard,
            { backgroundColor: Colors.ui.card },
            isCompletionDetails && {
              backgroundColor: Colors.green.background,
              borderWidth: 1,
              borderColor: Colors.green.light,
            },
          ]}
        >
          <View style={styles.actionHeaderRow}>
            <View style={styles.actionContainer}>
              <Text style={[styles.action, { color: actionInfo.color }]}>
                {actionInfo.label}
              </Text>
            </View>
            {renderScopeBadge(item.metadata, Colors)}
          </View>
          <View style={styles.details}>{renderDetails(item, tz, Colors)}</View>
          <View
            style={[
              styles.performedByContainer,
              { borderTopColor: Colors.ui.border },
              isCompletionDetails && [
                styles.completionPerformerContainer,
                { backgroundColor: Colors.green.lightest },
              ],
            ]}
          >
            {item.isSystemAction ? (
              <View style={styles.systemIconContainer}>
                <Feather name="cpu" size={24} color={Colors.ui.textMuted} />
              </View>
            ) : (
              <UserAvatar
                user={item.performedBy}
                size={isCompletionDetails ? 32 : 24}
                textStyle={{ fontSize: isCompletionDetails ? 12 : 10 }}
              />
            )}
            <View style={styles.performerInfo}>
              {isCompletionDetails && (
                <Text
                  style={[
                    styles.completionPerformerLabel,
                    { color: Colors.green.medium },
                  ]}
                >
                  Completed by
                </Text>
              )}
              <Text
                style={[
                  styles.performedBy,
                  { color: Colors.ui.textMuted },
                  isCompletionDetails && {
                    fontSize: 14,
                    fontWeight: "600",
                    color: Colors.green.dark,
                  },
                ]}
              >
                {performerName}
              </Text>
              <TimeStampBadge
                date={item.createdAt}
                noContainer={true}
                subtitle={true}
              />
            </View>
          </View>
        </View>
      </View>
    );
  };

  if (isLoading) {
    return <Spinner />;
  }
  return (
    <View
      style={[
        styles.screenContainer,
        { backgroundColor: Colors.ui.background },
      ]}
    >
      {sortedLogs.length === 0 ? (
        <Text style={[styles.emptyText, { color: Colors.ui.textMuted }]}>
          No logs available
        </Text>
      ) : (
        <FlatList
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
          data={sortedLogs}
          renderItem={renderLogItem}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            <Text style={[styles.emptyText, { color: Colors.ui.textMuted }]}>
              No logs available
            </Text>
          }
          contentContainerStyle={styles.container}
          contentInsetAdjustmentBehavior="automatic"
          style={{ backgroundColor: Colors.ui.background }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
  },
  container: {
    padding: 16,
    paddingBottom: 40,
  },
  emptyText: {
    textAlign: "center",
    fontSize: 16,
    marginTop: 20,
  },
  logItem: {
    flexDirection: "row",
    marginBottom: 16,
  },
  timeline: {
    alignItems: "center",
  },
  iconContainer: {
    width: 28,
    height: 28,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  line: {
    width: 2,
    flex: 1,
    marginTop: 4,
  },
  logCard: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 12,
    marginLeft: 12,
  },
  actionHeaderRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 8,
    gap: 8,
  },
  actionContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  action: {
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 20,
  },
  scopeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginLeft: 24,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  scopeText: {
    fontSize: 11,
    fontWeight: "500",
  },
  details: {
    marginTop: 0,
  },
  detailRow: {
    marginTop: 8,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 4,
  },
  detailValue: {
    fontSize: 12,
  },
  keyValue: {
    fontSize: 14,
  },
  performedByContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  systemIconContainer: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  performerInfo: {
    flex: 1,
    gap: 2,
  },
  performedBy: {
    fontSize: 12,
    fontWeight: "500",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "transparent",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },
  assigneeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  assigneeName: {
    fontSize: 12,
    fontWeight: "600",
  },
  dateBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  dateText: {
    fontSize: 12,
    fontWeight: "500",
  },
  locationBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  locationText: {
    fontSize: 12,
    fontWeight: "500",
  },
  followerBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  followerName: {
    fontSize: 12,
    fontWeight: "600",
  },
  textChangeOld: {
    fontSize: 12,
    fontWeight: "500",
    flexShrink: 1,
  },
  textChangeNew: {
    fontSize: 12,
    fontWeight: "600",
    flexShrink: 1,
  },
  changeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  changeText: {
    fontSize: 12,
    fontWeight: "500",
  },
  infoBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  infoText: {
    fontSize: 12,
    fontWeight: "500",
  },
  checklistBadge: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    maxWidth: "100%",
  },
  checklistText: {
    fontSize: 12,
    fontWeight: "500",
    flexShrink: 1,
  },
  equipmentBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  equipmentName: {
    fontSize: 12,
    fontWeight: "600",
  },
  scheduleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    flexShrink: 1,
  },
  scheduleText: {
    fontSize: 12,
    fontWeight: "500",
    flexShrink: 1,
  },
  creationInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 6,
    paddingLeft: 4,
  },
  creationInfoText: {
    fontSize: 11,
    fontWeight: "400",
    fontStyle: "italic",
  },
  formFieldBadge: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "transparent",
    maxWidth: "100%",
  },
  formFieldText: {
    fontSize: 12,
    fontWeight: "500",
    flexShrink: 1,
  },
  formDataContainer: {
    marginTop: 8,
    gap: 6,
  },
  formDataRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },
  formDataLabel: {
    fontSize: 12,
    fontWeight: "500",
  },
  formDataValue: {
    fontSize: 12,
    fontWeight: "400",
  },
  formChangeItem: {
    gap: 2,
  },
  formChangeFieldName: {
    fontSize: 12,
    fontWeight: "500",
  },
  formChangeValueRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
  },
  formChangeOldValue: {
    fontSize: 12,
    fontWeight: "400",
  },
  formChangeNewValue: {
    fontSize: 12,
    fontWeight: "500",
  },
  formChangeNewLabel: {
    fontSize: 12,
    fontWeight: "400",
  },
  formChangeClearedValue: {
    fontSize: 12,
    fontWeight: "400",
    fontStyle: "italic",
  },
  completionDetailsContainer: {
    gap: 12,
    marginTop: 8,
  },
  completionEmptyState: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  completionEmptyText: {
    fontSize: 13,
    fontWeight: "500",
    fontStyle: "italic",
  },
  completionNoteSection: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  completionNoteText: {
    fontSize: 13,
    lineHeight: 18,
  },
  completionTimeSection: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  completionTimeText: {
    fontSize: 13,
    fontWeight: "500",
  },
  completionMediaSection: {
    marginTop: 4,
  },
  completionPerformerContainer: {
    marginHorizontal: -16,
    marginBottom: -16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  completionPerformerLabel: {
    fontSize: 10,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  completionPerformerName: {
    fontSize: 14,
    fontWeight: "600",
  },
  incidentTypeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  incidentTypeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  incidentReportFieldLabel: {
    fontSize: 12,
    fontWeight: "500",
    marginBottom: 4,
  },
  incidentReportBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    flexShrink: 1,
  },
  incidentReportText: {
    fontSize: 12,
    fontWeight: "500",
    flexShrink: 1,
  },
  formDataSection: {
    gap: 6,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  formDataSectionLabel: {
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
});

export default LogsPinScreen;
