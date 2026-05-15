import { getSubcategoriesForType } from "@pin/contracts/entities";
import type { IncidentType } from "@pin/contracts/incidents";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface IncidentSubcategorySelectorProps {
  incidentType: IncidentType;
  selectedSubcategory: string | null;
  onSelect: (subcategory: string) => void;
}

export default function IncidentSubcategorySelector({
  incidentType,
  selectedSubcategory,
  onSelect,
}: IncidentSubcategorySelectorProps) {
  const Colors = useThemeColors();
  const subcategories = getSubcategoriesForType(incidentType);

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: Colors.ui.text }]}>
        Subcategory{" "}
        <Text style={[styles.requiredAsterisk, { color: Colors.red.medium }]}>
          *
        </Text>
      </Text>
      <View style={styles.grid}>
        {subcategories.map((subcategory) => {
          const isSelected = selectedSubcategory === subcategory;
          return (
            <Pressable
              key={subcategory}
              style={[
                styles.subcategoryCard,
                {
                  backgroundColor: Colors.ui.card,
                  borderColor: Colors.ui.border,
                },
                isSelected && {
                  backgroundColor: Colors.red.lightest,
                  borderColor: Colors.red.medium,
                },
              ]}
              onPress={() => onSelect(subcategory)}
            >
              <Text
                style={[
                  styles.subcategoryLabel,
                  { color: Colors.ui.text },
                  isSelected && { color: Colors.red.medium },
                ]}
              >
                {subcategory}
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
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
  },
  requiredAsterisk: {
    fontSize: 16,
    fontWeight: "700",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  subcategoryCard: {
    borderRadius: 12,
    borderWidth: 2,
    paddingVertical: 15,
    paddingHorizontal: 15,
    flex: 1,
    flexBasis: "45%",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 56,
  },
  subcategoryLabel: {
    fontSize: 15,
    fontWeight: "400",
    textAlign: "center",
    flexWrap: "wrap",
  },
});
