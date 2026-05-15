import { Feather } from "@expo/vector-icons";
import type { IncidentType } from "@pin/contracts/incidents";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import { INCIDENT_TYPES } from "../config/incidentConfig";

interface IncidentTypeSelectorProps {
  selectedType: IncidentType | null;
  onSelect: (type: IncidentType) => void;
}

export default function IncidentTypeSelector({
  selectedType,
  onSelect,
}: IncidentTypeSelectorProps) {
  const Colors = useThemeColors();

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: Colors.ui.text }]}>
        Incident Type*
      </Text>
      <View style={styles.optionsRow}>
        {INCIDENT_TYPES.map((type) => {
          const isSelected = selectedType === type.value;
          return (
            <Pressable
              key={type.value}
              style={[
                styles.typeCard,
                {
                  backgroundColor: Colors.ui.card,
                  borderColor: Colors.ui.border,
                },
                isSelected && {
                  backgroundColor: Colors.red.lightest,
                  borderColor: Colors.red.medium,
                },
              ]}
              onPress={() => onSelect(type.value)}
            >
              <Feather name={type.icon} size={24} color={Colors.red.medium} />
              <Text style={[styles.typeLabel, { color: Colors.ui.text }]}>
                {type.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
    paddingVertical: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
  },
  optionsRow: {
    flexDirection: "row",
    gap: 12,
  },
  typeCard: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: "center",
    gap: 12,
  },
  typeLabel: {
    fontSize: 15,
    fontWeight: "400",
  },
});
