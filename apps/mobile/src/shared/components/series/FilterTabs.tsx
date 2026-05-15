import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity } from "react-native";

import type { SeriesInstanceFilter } from "@pin/contracts/series";
import { useThemeColors } from "src/hooks/useThemeColors";

interface FilterTabsProps {
  selectedFilter: SeriesInstanceFilter;
  onFilterChange: (filter: SeriesInstanceFilter) => void;
  activeCount: number;
  overdueCount: number;
  completedCount: number;
  cancelledCount: number;
}

const FilterTabs = ({
  selectedFilter,
  onFilterChange,
  activeCount,
  overdueCount,
  completedCount,
  cancelledCount,
}: FilterTabsProps) => {
  const ThemeColors = useThemeColors();
  const filters: Array<{
    key: SeriesInstanceFilter;
    label: string;
    count: number | null;
  }> = [
    { key: "active", label: "Active", count: activeCount },
    { key: "overdue", label: "Overdue", count: overdueCount },
    { key: "scheduled", label: "Scheduled", count: null },
    {
      key: "completed",
      label: "Completed",
      count: completedCount,
    },
    {
      key: "cancelled",
      label: "Cancelled",
      count: cancelledCount,
    },
  ];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={[
        styles.filterContainer,
        { borderColor: ThemeColors.ui.separator },
      ]}
      contentContainerStyle={styles.filterContent}
    >
      {filters.map((filter) => {
        const isActive = selectedFilter === filter.key;
        return (
          <TouchableOpacity
            key={filter.key}
            style={[
              styles.filterTab,
              {
                backgroundColor: ThemeColors.ui.card,
                borderColor: ThemeColors.ui.border,
              },
              isActive && {
                backgroundColor: ThemeColors.blue.light,
                borderColor: ThemeColors.blue.medium,
              },
            ]}
            onPress={() => onFilterChange(filter.key)}
          >
            <Text
              style={[
                styles.filterTabText,
                { color: ThemeColors.ui.text },
                isActive && { color: ThemeColors.blue.medium },
              ]}
            >
              {filter.label}
              {filter.count !== null && ` (${filter.count})`}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  filterContainer: {
    borderBottomWidth: 1,
    marginBottom: 12,
  },
  filterContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  filterTab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: "500",
  },
});

export default FilterTabs;
