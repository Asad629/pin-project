import { Ionicons } from "@expo/vector-icons";
import type { DailySummaryData } from "@pin/contracts/analytics";
import { StyleSheet, Text, View } from "react-native";
import { Divider, UserAvatar } from "shared/components";
import { formatTimeCompact } from "shared/utils/timeUtils";
import { useThemeColors } from "src/hooks/useThemeColors";

type TeamMember = DailySummaryData["teamActivity"][number];

interface TeamActivitySectionProps {
  members: TeamMember[];
}

function getDepartmentName(member: TeamMember): string {
  const dept = member.user.departments?.find(
    (d) => d.id === member.departmentId,
  );
  if (dept) return dept.name;
  return member.user.departments?.[0]?.name ?? "";
}

const TeamMemberRow = ({ member }: { member: TeamMember }) => {
  const Colors = useThemeColors();

  return (
    <View style={styles.row}>
      <UserAvatar user={member.user} size={28} />
      <View style={styles.info}>
        <Text
          style={[styles.name, { color: Colors.ui.text }]}
          numberOfLines={1}
        >
          {member.user.firstName} {member.user.lastName}
        </Text>
        <Text
          style={[styles.department, { color: Colors.ui.textSecondary }]}
          numberOfLines={1}
        >
          {getDepartmentName(member)}
        </Text>
      </View>
      <View style={styles.stats}>
        <View style={styles.statItem}>
          <Ionicons
            name="checkmark-circle-outline"
            size={13}
            color={Colors.green.medium}
          />
          <Text style={[styles.statText, { color: Colors.ui.textSecondary }]}>
            {member.pinsCompleted}
          </Text>
        </View>
        <View style={styles.statItem}>
          <Ionicons
            name="timer-outline"
            size={13}
            color={Colors.orange.medium}
          />
          <Text style={[styles.statText, { color: Colors.ui.textSecondary }]}>
            {formatTimeCompact(member.totalTimeLoggedMinutes)}
          </Text>
        </View>
      </View>
    </View>
  );
};

const TeamActivitySection = ({ members }: TeamActivitySectionProps) => {
  const Colors = useThemeColors();

  if (members.length === 0) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="people" size={20} color={Colors.ui.text} />
        <Text style={[styles.headerTitle, { color: Colors.ui.text }]}>
          Team Activity
        </Text>
        <View
          style={[styles.countBadge, { backgroundColor: Colors.ui.separator }]}
        >
          <Text style={[styles.countText, { color: Colors.ui.textSecondary }]}>
            {members.length}
          </Text>
        </View>
      </View>
      <View style={[styles.card, { backgroundColor: Colors.ui.card }]}>
        {members.map((member, index) => (
          <View key={member.user.id}>
            {index > 0 && <Divider />}
            <TeamMemberRow member={member} />
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 4,
    marginBottom: 10,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "700",
    flex: 1,
  },
  countBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  countText: {
    fontSize: 13,
    fontWeight: "700",
  },
  card: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    gap: 8,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 13,
    fontWeight: "500",
  },
  department: {
    fontSize: 11,
    marginTop: 1,
  },
  stats: {
    flexDirection: "row",
    gap: 10,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  statText: {
    fontSize: 12,
    fontWeight: "600",
  },
});

export default TeamActivitySection;
