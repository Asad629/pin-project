import { Feather } from "@expo/vector-icons";
import type { Department, User } from "@pin/contracts/entities";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { getFullName } from "shared/utils/name";
import { useThemeColors } from "src/hooks/useThemeColors";
import DepartmentIcon from "./Departments/DepartmentIcon";
import UserAvatar from "./people/UserAvatar";

interface AssignmentRowProps {
  assignee?: User | null;
  assigneeName?: string | null;
  department?: Department | null;
  departmentName?: string | null;
  onPress: () => void;
  disabled?: boolean;
}

const AssignmentRow = ({
  assignee,
  assigneeName,
  department,
  departmentName,
  onPress,
  disabled = false,
}: AssignmentRowProps) => {
  const Colors = useThemeColors();
  const effectiveAssigneeName = assignee ? getFullName(assignee) : assigneeName;
  const effectiveDepartmentName = department?.name || departmentName;
  const hasAssignment = effectiveAssigneeName || effectiveDepartmentName;

  const renderAssigneeIcon = () => {
    if (assignee) {
      return <UserAvatar user={assignee} department={department} />;
    }
    if (department) {
      return <DepartmentIcon department={department} />;
    }
    if (effectiveAssigneeName || effectiveDepartmentName) {
      return (
        <View
          style={[
            styles.placeholderIcon,
            { backgroundColor: Colors.iconBg.blue },
          ]}
        >
          <Feather name="user" size={16} color={Colors.blue.medium} />
        </View>
      );
    }
    return null;
  };

  return (
    <Pressable
      style={[
        styles.container,
        { backgroundColor: Colors.ui.card, borderColor: Colors.ui.separator },
      ]}
      onPress={onPress}
      disabled={disabled}
    >
      <View style={styles.contentWrapper}>
        <Text style={[styles.labelText, { color: Colors.ui.textSecondary }]}>
          Assigned to
        </Text>
        {hasAssignment ? (
          <View style={styles.assigneeSection}>
            {renderAssigneeIcon()}
            <View style={styles.assigneeTextContainer}>
              <Text
                style={[styles.assigneeText, { color: Colors.blue.medium }]}
              >
                {effectiveAssigneeName || effectiveDepartmentName}
              </Text>
              {effectiveAssigneeName && effectiveDepartmentName && (
                <Text
                  style={[
                    styles.departmentText,
                    { color: Colors.ui.textSecondary },
                  ]}
                >
                  {effectiveDepartmentName}
                </Text>
              )}
            </View>
          </View>
        ) : (
          <Text
            style={[styles.placeholderText, { color: Colors.ui.textMuted }]}
          >
            Select assignee
          </Text>
        )}
      </View>
      {!disabled && (
        <Feather
          name="chevron-right"
          size={18}
          color={Colors.ui.textSecondary}
        />
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  contentWrapper: {
    flex: 1,
    gap: 4,
  },
  labelText: {
    fontSize: 14,
    fontWeight: "400",
    marginBottom: 4,
  },
  assigneeSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  assigneeTextContainer: {
    flex: 1,
  },
  assigneeText: {
    fontSize: 16,
    fontWeight: "500",
  },
  departmentText: {
    fontSize: 12,
    fontWeight: "400",
  },
  placeholderText: {
    fontSize: 14,
    fontWeight: "500",
  },
  placeholderIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default AssignmentRow;
