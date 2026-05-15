import type { EquipmentCondition } from "@pin/contracts/equipment";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface ConditionOption {
  value: EquipmentCondition;
  label: string;
}

interface ConditionGridProps {
  selectedCondition: EquipmentCondition;
  onConditionChange: (condition: EquipmentCondition) => void;
  currentCondition?: EquipmentCondition;
}

const conditionOptions: ConditionOption[][] = [
  [
    { value: "EXCELLENT", label: "Excellent" },
    { value: "GOOD", label: "Good" },
  ],
  [
    { value: "POOR", label: "Poor" },
    { value: "OUT_OF_SERVICE", label: "Out of Service" },
  ],
];

export const ConditionGrid = ({
  selectedCondition,
  onConditionChange,
  currentCondition,
}: ConditionGridProps) => {
  const Colors = useThemeColors();
  return (
    <View style={styles.conditionContainer}>
      {conditionOptions.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.conditionRow}>
          {row.map((option) => {
            const isCurrent = currentCondition === option.value;
            const isSelected = selectedCondition === option.value;

            return (
              <Pressable
                key={option.value}
                style={[
                  styles.conditionButton,
                  {
                    borderColor: Colors.ui.border,
                    backgroundColor: Colors.ui.card,
                  },
                  isCurrent &&
                    !isSelected && {
                      backgroundColor: Colors.ui.separator,
                      borderColor: Colors.ui.border,
                      borderStyle: "dashed",
                    },
                  isSelected && {
                    backgroundColor: Colors.orange.medium + "10",
                    borderColor: Colors.orange.medium,
                  },
                ]}
                onPress={() => onConditionChange(option.value)}
              >
                <Text
                  style={[
                    styles.conditionText,
                    { color: Colors.ui.text },
                    isCurrent && !isSelected && { color: Colors.ui.textMuted },
                    isSelected && {
                      color: Colors.orange.medium,
                      fontWeight: "600",
                    },
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  conditionContainer: {
    gap: 8,
  },
  conditionRow: {
    flexDirection: "row",
    gap: 8,
  },
  conditionButton: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  conditionText: {
    fontSize: 14,
    fontWeight: "500",
  },
});
