import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface EmptyEquipmentListProps {
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

const EmptyEquipmentList = ({
  hasActiveFilters,
  onClearFilters,
}: EmptyEquipmentListProps) => {
  const Colors = useThemeColors();
  return (
    <View style={styles.container}>
      <View
        style={[styles.iconContainer, { backgroundColor: Colors.ui.separator }]}
      >
        <Feather name="tool" size={40} color={Colors.ui.textSecondary} />
      </View>
      <Text style={[styles.title, { color: Colors.ui.text }]}>
        {hasActiveFilters ? "No equipment found" : "No equipment yet"}
      </Text>
      <Text style={[styles.description, { color: Colors.ui.textSecondary }]}>
        {hasActiveFilters
          ? "Try adjusting your filters to see more results."
          : "Equipment added to your organization will appear here."}
      </Text>
      {hasActiveFilters && (
        <Text
          style={[styles.clearButton, { color: Colors.blue.medium }]}
          onPress={onClearFilters}
        >
          Clear all filters
        </Text>
      )}
    </View>
  );
};

export default EmptyEquipmentList;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
    textAlign: "center",
  },
  description: {
    fontSize: 16,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 20,
  },
  clearButton: {
    fontSize: 16,
    fontWeight: "500",
  },
});
