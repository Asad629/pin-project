import { Ionicons } from "@expo/vector-icons";
import type { Pin } from "@pin/contracts/entities";
import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { STATUS_OPTIONS_MAP } from "src/constants";
import PinCard from "src/features/pins/list/PinCard";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useLevels } from "src/stores/tenantStore";
import { formatLocationWithLevel } from "src/utils/levels";
import { getPinRecurrenceState } from "src/utils/pinHelpers";

interface CreatedSectionProps {
  pins: Pin[];
}

const CreatedSection = ({ pins }: CreatedSectionProps) => {
  const router = useRouter();
  const levels = useLevels();
  const Colors = useThemeColors();

  if (pins.length === 0) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="add-circle" size={20} color={Colors.blue.medium} />
        <Text style={[styles.headerTitle, { color: Colors.ui.text }]}>
          Created
        </Text>
        <View
          style={[styles.countBadge, { backgroundColor: Colors.ui.separator }]}
        >
          <Text style={[styles.countText, { color: Colors.ui.textSecondary }]}>
            {pins.length}
          </Text>
        </View>
      </View>
      <View style={styles.list}>
        {pins.map((pin) => {
          const { isRecurring, isPaused } = getPinRecurrenceState(pin);

          return (
            <PinCard
              key={pin.id}
              isUser={!!pin.assignee}
              title={pin.title}
              createdAt={pin.createdAt}
              urgent={pin.urgent}
              department={pin.department ?? undefined}
              assignee={pin.assignee}
              onPress={() => router.push(`/(protected)/pins/${pin.id}`)}
              dueDateTime={pin.dueDateTime}
              resolved={!!pin.completion}
              completedAt={pin.completion?.completedAt}
              isPrivate={pin.isPrivate}
              locationName={formatLocationWithLevel(
                pin.location?.name,
                pin.levelId,
                levels,
              )}
              status={STATUS_OPTIONS_MAP[pin.status]}
              equipmentName={pin.equipment?.name}
              isRecurring={isRecurring}
              isPaused={isPaused}
              isCancelled={pin.status === "CANCELLED"}
              convertedToIncident={!!pin.convertedToIncident}
              compact
            />
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 10,
    marginTop: 8,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 4,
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
  list: {
    gap: 8,
  },
});

export default CreatedSection;
