import type { Inventory } from "@pin/contracts/entities";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface UnitCostProps {
  inventory: Inventory;
}

const UnitCost = ({ inventory }: UnitCostProps) => {
  const Colors = useThemeColors();

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.field,
          { backgroundColor: Colors.ui.card, borderColor: Colors.ui.separator },
        ]}
      >
        <Text style={[styles.title, { color: Colors.ui.textSecondary }]}>
          Unit
        </Text>
        <Text style={[styles.value, { color: Colors.ui.text }]}>
          {inventory.unit ?? ""}
        </Text>
      </View>
      <View
        style={[
          styles.field,
          { backgroundColor: Colors.ui.card, borderColor: Colors.ui.separator },
        ]}
      >
        <Text style={[styles.title, { color: Colors.ui.textSecondary }]}>
          Cost
        </Text>
        <Text style={[styles.value, { color: Colors.ui.text }]}>
          ${Number(inventory.costPerUnit ?? 0).toFixed(2)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 8,
  },
  field: {
    flex: 1,
    flexDirection: "row",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
  },
  title: {
    fontSize: 14,
  },
  value: {
    fontSize: 15,
    fontWeight: "500",
    lineHeight: 20,
  },
});

export default UnitCost;
