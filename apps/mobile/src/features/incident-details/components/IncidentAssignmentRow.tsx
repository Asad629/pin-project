import { Feather } from "@expo/vector-icons";
import type { Incident } from "@pin/contracts/entities";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { UserAvatar } from "shared/components";
import { getFullName } from "shared/utils/name";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useHasPermission } from "src/stores/userProfileStore";

interface IncidentAssignmentRowProps {
  incident: Incident;
}

export default function IncidentAssignmentRow({
  incident,
}: IncidentAssignmentRowProps) {
  const Colors = useThemeColors();
  const canWrite = useHasPermission("incidents.write");

  const handlePress = () => {
    if (canWrite) {
      router.push(`/incidents/${incident.id}/select-assignee`);
    }
  };

  return (
    <Pressable
      style={[styles.container, { backgroundColor: Colors.ui.card }]}
      onPress={handlePress}
      disabled={!canWrite}
    >
      <View style={styles.contentWrapper}>
        <View style={styles.labelRow}>
          <Text style={[styles.labelText, { color: Colors.ui.textMuted }]}>
            Assigned to
          </Text>
        </View>
        <View style={styles.assigneeSection}>
          {incident.assignee ? (
            <>
              <UserAvatar user={incident.assignee} />
              <View style={styles.assigneeTextContainer}>
                <Text style={[styles.assigneeText, { color: Colors.ui.text }]}>
                  {getFullName(incident.assignee)}
                </Text>
                {incident.assignee.departments?.[0]?.name && (
                  <Text
                    style={[
                      styles.departmentText,
                      { color: Colors.ui.textMuted },
                    ]}
                  >
                    {incident.assignee.departments[0].name}
                  </Text>
                )}
              </View>
            </>
          ) : (
            <Text style={[styles.assigneeText, { color: Colors.ui.textMuted }]}>
              Unassigned
            </Text>
          )}
        </View>
      </View>
      {canWrite && (
        <Feather name="chevron-right" size={18} color={Colors.ui.textMuted} />
      )}
    </Pressable>
  );
}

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
});
