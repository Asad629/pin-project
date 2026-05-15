import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { formatTimeCompact } from "shared/utils/timeUtils";
import { useThemeColors } from "src/hooks/useThemeColors";

interface SummaryStatsProps {
  pinsCompleted: number;
  pinsCreated: number;
  activeTeamMembers: number;
  totalTimeLoggedMinutes: number;
}

interface StatCardProps {
  label: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  bgColor: string;
}

const StatCard = ({ label, value, icon, color, bgColor }: StatCardProps) => {
  const Colors = useThemeColors();

  return (
    <View style={[styles.card, { backgroundColor: bgColor }]}>
      <View style={styles.cardHeader}>
        <Ionicons name={icon} size={16} color={color} />
      </View>
      <Text style={[styles.cardValue, { color }]}>{value}</Text>
      <Text style={[styles.cardLabel, { color: Colors.ui.textSecondary }]}>
        {label}
      </Text>
    </View>
  );
};

const SummaryStats = ({
  pinsCompleted,
  pinsCreated,
  activeTeamMembers,
  totalTimeLoggedMinutes,
}: SummaryStatsProps) => {
  const Colors = useThemeColors();

  return (
    <View style={styles.grid}>
      <View style={styles.row}>
        <StatCard
          label="Pins Completed"
          value={String(pinsCompleted)}
          icon="checkmark-circle"
          color={Colors.green.medium}
          bgColor={Colors.green.light}
        />
        <StatCard
          label="Pins Created"
          value={String(pinsCreated)}
          icon="add-circle"
          color={Colors.blue.medium}
          bgColor={Colors.blue.light}
        />
      </View>
      <View style={styles.row}>
        <StatCard
          label="Active Members"
          value={String(activeTeamMembers)}
          icon="people"
          color={Colors.ui.text}
          bgColor={Colors.ui.card}
        />
        <StatCard
          label="Time Logged"
          value={formatTimeCompact(totalTimeLoggedMinutes)}
          icon="timer"
          color={Colors.orange.medium}
          bgColor={Colors.orange.light}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  grid: {
    gap: 10,
  },
  row: {
    flexDirection: "row",
    gap: 10,
  },
  card: {
    flex: 1,
    borderRadius: 12,
    padding: 14,
  },
  cardHeader: {
    marginBottom: 8,
  },
  cardValue: {
    fontSize: 22,
    fontWeight: "700",
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: "500",
    marginTop: 2,
  },
});

export default SummaryStats;
