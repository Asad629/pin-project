import React from "react";
import { StyleSheet, Text } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useTimezone } from "src/stores/tenantStore";
import { getDueDateStatus } from "../../utils/dueDateUtils";
import Badge from "./Badge";

interface DueDateBadgeProps {
  dueDateTime: string | null | undefined;
  isCompleted?: boolean;
  isCancelled?: boolean;
}

const DueDateBadge = ({
  dueDateTime,
  isCompleted = false,
  isCancelled = false,
}: DueDateBadgeProps) => {
  const Colors = useThemeColors();
  const timezone = useTimezone();

  if (isCompleted || isCancelled) {
    return;
  }

  const status = getDueDateStatus(dueDateTime, Colors, timezone);
  if (!status) {
    return (
      <Text style={[styles.notSetText, { color: Colors.ui.textSecondary }]}>
        Not set
      </Text>
    );
  }

  return (
    <Badge
      text={status.label}
      backgroundColor={status.color.background}
      textColor={status.color.text}
    />
  );
};

const styles = StyleSheet.create({
  notSetText: {
    fontSize: 12,
    fontWeight: "500",
  },
});

export default DueDateBadge;
