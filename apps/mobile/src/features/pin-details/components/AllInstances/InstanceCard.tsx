import { Feather } from "@expo/vector-icons";
import dayjs from "dayjs";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import type { Pin } from "@pin/contracts/entities";
import { isOverdue as checkOverdue } from "shared/utils/dueDateUtils";
import { getFullName } from "shared/utils/name";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useTimezone } from "src/stores/tenantStore";
import sharedStyles from "./instanceCardStyles";

interface InstanceCardProps {
  occurrence: Pin;
  onPress?: (pinId: string) => void;
  isCurrentPin?: boolean;
  hideTime?: boolean;
  isHourly?: boolean;
}

const InstanceCard = ({
  occurrence,
  onPress,
  isCurrentPin = false,
  hideTime = false,
  isHourly = false,
}: InstanceCardProps) => {
  const themeColors = useThemeColors();
  const timezone = useTimezone();
  const isCompleted = occurrence.status === "COMPLETE";
  const isCancelled = occurrence.status === "CANCELLED";
  const isOverdue =
    !isCompleted && !isCancelled
      ? checkOverdue(occurrence.dueDateTime, timezone)
      : false;

  let iconName: string;
  let bgColor: string;

  if (isCompleted) {
    iconName = "check-circle";
    bgColor = themeColors.green.markComplete;
  } else if (isCancelled) {
    iconName = "x-circle";
    bgColor = themeColors.orange.medium;
  } else if (isOverdue) {
    iconName = "alert-circle";
    bgColor = themeColors.red.medium;
  } else {
    iconName = "clock";
    bgColor = themeColors.blue.medium;
  }

  const dateFormat =
    isHourly && !hideTime ? "MMM D, YYYY [at] h:mm A" : "MMM D, YYYY";
  const dateStr = occurrence.dueDateTime
    ? dayjs(occurrence.dueDateTime).format(dateFormat)
    : dayjs(occurrence.createdAt).format(dateFormat);

  let assignmentText: string;
  if (isCancelled) {
    const description = occurrence.description || "";
    const reasonMatch = description.match(
      /Instance Cancelled - Reason: (.+?)(?:\n|$)/,
    );
    if (reasonMatch) {
      assignmentText = `Reason: ${reasonMatch[1]}`;
    } else if (description.includes("Instance Cancelled")) {
      assignmentText = "Reason: No reason provided";
    } else {
      assignmentText = `Reason: ${description || "No reason provided"}`;
    }
  } else if (isCompleted && occurrence.completion) {
    assignmentText = `Completed by ${getFullName(occurrence.completion.completedBy)} at ${dayjs(
      occurrence.completion.completedAt,
    ).format("MMM D, h:mm A")}`;
  } else {
    const assigneeName = occurrence.assignee
      ? getFullName(occurrence.assignee)
      : occurrence.department?.name || "Unassigned";
    const locationStr = occurrence.location?.name || "No location";
    assignmentText = `Assigned to ${assigneeName} • ${locationStr}`;
  }

  const isTappable = onPress && !isCurrentPin;

  const content = (
    <>
      <View style={[sharedStyles.iconCircle, { backgroundColor: bgColor }]}>
        <Feather name={iconName as any} size={20} color="white" />
      </View>
      <View style={sharedStyles.instanceContent}>
        <View style={sharedStyles.instanceHeader}>
          <Text
            style={[sharedStyles.instanceDate, { color: themeColors.ui.text }]}
          >
            {dateStr}
          </Text>
          {isCurrentPin && (
            <Text
              style={[
                styles.viewingBadge,
                {
                  color: themeColors.ui.textSecondary,
                  backgroundColor: themeColors.ui.separator,
                },
              ]}
            >
              VIEWING
            </Text>
          )}
        </View>
        <Text
          style={[
            sharedStyles.instanceStatus,
            { color: themeColors.ui.textSecondary },
          ]}
          numberOfLines={1}
        >
          {assignmentText}
        </Text>
      </View>
      {isTappable && (
        <Feather
          name="chevron-right"
          size={20}
          color={themeColors.ui.textSecondary}
        />
      )}
    </>
  );

  if (isTappable) {
    return (
      <TouchableOpacity
        style={[
          sharedStyles.instanceItem,
          { backgroundColor: themeColors.ui.card },
        ]}
        onPress={() => onPress(occurrence.id)}
        activeOpacity={0.7}
      >
        {content}
      </TouchableOpacity>
    );
  }

  return (
    <View
      style={[
        sharedStyles.instanceItem,
        { backgroundColor: themeColors.ui.card },
      ]}
    >
      {content}
    </View>
  );
};

const styles = StyleSheet.create({
  viewingBadge: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: "hidden",
  },
});

export default InstanceCard;
