import { Feather, Ionicons } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { getFullName } from "shared/utils/name";
import { useThemeColors } from "src/hooks/useThemeColors";
import type { PinAssignee } from "src/stores/newPinStore";
import AssigneeIcon from "./AssigneeIcon";

interface AssigneeSectionProps {
  assignee: PinAssignee | null;
  incident: boolean;
  onPress: () => void;
  aiSuggested?: boolean;
}

export default function AssigneeSection({
  assignee,
  incident,
  onPress,
  aiSuggested,
}: AssigneeSectionProps) {
  const Colors = useThemeColors();
  const displayName = assignee?.user
    ? getFullName(assignee.user)
    : (assignee?.department?.name ?? "Select assignee");

  if (incident) {
    return (
      <View
        style={[
          styles.incidentSettingsGroup,
          { backgroundColor: Colors.red.lightest },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: Colors.ui.text }]}>
          Assignee*
        </Text>
        <View style={styles.incidentRow}>
          <View style={styles.infoContent}>
            <AssigneeIcon assignee={assignee} />
            <Text
              style={
                assignee
                  ? [styles.text, { color: Colors.ui.textSecondary }]
                  : [styles.placeholder, { color: Colors.ui.textMuted }]
              }
            >
              {displayName}
            </Text>
          </View>
          <Feather name="lock" size={20} color={Colors.ui.textSecondary} />
        </View>
        <Text
          style={[styles.lockedSubtext, { color: Colors.ui.textSecondary }]}
        >
          Assignment is locked to the Incidents Team for all incidents
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.settingsGroup, { backgroundColor: Colors.ui.card }]}>
      <Pressable style={styles.row} onPress={onPress}>
        <View style={styles.infoRowContent}>
          <View style={styles.sectionTitleRow}>
            {aiSuggested && assignee ? (
              <Ionicons
                name="sparkles"
                size={14}
                color={Colors.purple.medium}
              />
            ) : null}
            <Text style={[styles.sectionTitle, { color: Colors.ui.text }]}>
              Assignee*
            </Text>
          </View>
          <View style={styles.infoContent}>
            <AssigneeIcon assignee={assignee} />
            <Text
              style={
                assignee
                  ? [styles.text, { color: Colors.ui.textSecondary }]
                  : [styles.placeholder, { color: Colors.ui.textMuted }]
              }
            >
              {displayName}
            </Text>
          </View>
        </View>
        <Feather
          name="chevron-right"
          size={16}
          color={Colors.ui.textSecondary}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  settingsGroup: {
    borderRadius: 10,
    paddingHorizontal: 16,
  },
  incidentSettingsGroup: {
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  incidentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingRight: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
  },
  infoRowContent: {
    flex: 1,
    gap: 12,
  },
  infoContent: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "500",
  },
  text: {
    fontSize: 14,
    fontWeight: "500",
  },
  placeholder: {
    fontSize: 14,
    fontWeight: "500",
  },
  lockedSubtext: {
    fontSize: 13,
    marginTop: 2,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
});
