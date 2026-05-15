import { Feather } from "@expo/vector-icons";
import type { Pin } from "@pin/contracts/entities";
import { router } from "expo-router";
import React from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { DepartmentIcon, UserAvatar } from "shared/components";
import { getFullName } from "shared/utils/name";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useHasPermission, useUserProfile } from "src/stores/userProfileStore";

interface PinAssignmentRowProps {
  pinDetails?: Pin;
  pinId: string;
  onClaim?: () => void;
}

const PinAssignmentRow = ({
  pinDetails,
  pinId,
  onClaim,
}: PinAssignmentRowProps) => {
  const Colors = useThemeColors();
  const canReassignPermission = useHasPermission("pins.reassign");
  const userProfile = useUserProfile();
  const isAssignedToMe = pinDetails?.assignee?.id === userProfile?.id;

  const renderAssigneeIcon = () => {
    if (pinDetails?.assignee) {
      return (
        <UserAvatar
          user={pinDetails.assignee}
          department={pinDetails?.department}
        />
      );
    }
    return <DepartmentIcon department={pinDetails?.department} />;
  };

  const isCompleted = !!pinDetails?.completion;
  const isConvertedToIncident = !!pinDetails?.convertedToIncident;
  const canReassign =
    canReassignPermission && !isCompleted && !isConvertedToIncident;
  const canClaim =
    !canReassignPermission &&
    !isAssignedToMe &&
    !isCompleted &&
    !isConvertedToIncident;
  const showAction = canReassign || canClaim;

  const handlePress = () => {
    if (canReassign) {
      router.push(`/pins/${pinId}/assign-to`);
    } else if (canClaim && onClaim) {
      Alert.alert(
        "Assign to me",
        "Are you sure you want to assign this pin to yourself?",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Assign", onPress: onClaim },
        ],
      );
    }
  };

  return (
    <Pressable
      style={[styles.container, { backgroundColor: Colors.ui.card }]}
      onPress={handlePress}
      disabled={!showAction}
    >
      <View
        style={[
          styles.contentWrapper,
          isConvertedToIncident && styles.lockedContent,
        ]}
      >
        <View style={styles.labelRow}>
          <Text style={[styles.labelText, { color: Colors.ui.textMuted }]}>
            Assigned to
          </Text>
          {canClaim && (
            <View
              style={[
                styles.claimBadge,
                {
                  backgroundColor: Colors.blue.light,
                  borderColor: Colors.blue.medium + "30",
                },
              ]}
            >
              <Text style={[styles.claimText, { color: Colors.blue.medium }]}>
                Assign to me
              </Text>
            </View>
          )}
        </View>
        <View style={styles.assigneeSection}>
          {renderAssigneeIcon()}
          <View style={styles.assigneeTextContainer}>
            <Text
              style={[
                styles.assigneeText,
                { color: Colors.ui.text },
                isConvertedToIncident && { color: Colors.ui.textMuted },
              ]}
            >
              {pinDetails?.assignee
                ? getFullName(pinDetails.assignee)
                : pinDetails?.department?.name}
            </Text>
            {pinDetails?.assignee && pinDetails?.department?.name && (
              <Text
                style={[styles.departmentText, { color: Colors.ui.textMuted }]}
              >
                {pinDetails.department.name}
              </Text>
            )}
          </View>
        </View>
      </View>
      {isConvertedToIncident ? (
        <Feather name="lock" size={16} color={Colors.ui.textMuted} />
      ) : canReassign ? (
        <Feather name="chevron-right" size={18} color={Colors.ui.textMuted} />
      ) : null}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 10,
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
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  labelText: {
    fontSize: 14,
    fontWeight: "400",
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
  claimBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  claimText: {
    fontSize: 12,
    fontWeight: "600",
  },
  lockedContent: {
    opacity: 0.5,
  },
});

export default PinAssignmentRow;
