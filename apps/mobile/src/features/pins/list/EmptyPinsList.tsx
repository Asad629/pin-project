import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface EmptyPinsListProps {
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

const EmptyPinsList = ({
  hasActiveFilters,
  onClearFilters,
}: EmptyPinsListProps) => {
  const Colors = useThemeColors();

  return (
    <View style={styles.container}>
      <Text style={[styles.text, { color: Colors.ui.textSecondary }]}>
        {hasActiveFilters
          ? "No results match your current filters"
          : "There are no pins at the moment"}
      </Text>
      {hasActiveFilters && (
        <TouchableOpacity
          style={[styles.clearButton, { backgroundColor: Colors.iconBg.red }]}
          onPress={onClearFilters}
          activeOpacity={0.7}
        >
          <Text style={[styles.clearText, { color: Colors.red.medium }]}>
            Clear all filters
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  text: {
    fontSize: 16,
    textAlign: "center",
  },
  clearButton: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
    alignSelf: "center",
  },
  clearText: {
    fontSize: 14,
    fontWeight: "500",
  },
});

export default EmptyPinsList;
