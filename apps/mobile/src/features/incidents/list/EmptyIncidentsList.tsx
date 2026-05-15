import { useMemo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { ColorPalette } from "shared/colors";
import { useThemeColors } from "src/hooks/useThemeColors";

interface EmptyIncidentsListProps {
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

const EmptyIncidentsList = ({
  hasActiveFilters,
  onClearFilters,
}: EmptyIncidentsListProps) => {
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.container}>
      <Text style={dynamicStyles.text}>
        {hasActiveFilters
          ? "No results match your current filters"
          : "There are no incidents at the moment"}
      </Text>
      {hasActiveFilters && (
        <TouchableOpacity
          style={dynamicStyles.clearButton}
          onPress={onClearFilters}
          activeOpacity={0.7}
        >
          <Text style={dynamicStyles.clearText}>Clear all filters</Text>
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
});

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    text: {
      fontSize: 16,
      textAlign: "center",
      color: colors.gray.darker,
    },
    clearButton: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 16,
      paddingHorizontal: 12,
      paddingVertical: 6,
      backgroundColor: colors.red.light,
      borderRadius: 8,
      gap: 4,
      alignSelf: "center",
    },
    clearText: {
      color: colors.red.medium,
      fontSize: 14,
      fontWeight: "500",
    },
  });

export default EmptyIncidentsList;
