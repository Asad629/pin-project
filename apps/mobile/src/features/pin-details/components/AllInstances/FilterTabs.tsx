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
  const Colors = useThemeColors();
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
      style={[styles.filterContainer, { borderColor: Colors.ui.border }]}
      contentContainerStyle={styles.filterContent}
    >
      {filters.map((filter) => (
        <TouchableOpacity
          key={filter.key}
          style={[
            styles.filterTab,
            {
              borderColor: Colors.ui.border,
              backgroundColor: Colors.ui.card,
            },
            selectedFilter === filter.key && {
              backgroundColor: Colors.blue.lightest,
              borderColor: Colors.blue.medium,
            },
          ]}
          onPress={() => onFilterChange(filter.key)}
        >
          <Text
            style={[
              styles.filterTabText,
              { color: Colors.ui.textSecondary },
              selectedFilter === filter.key && { color: Colors.blue.medium },
            ]}
          >
            {filter.label}
            {filter.count !== null && ` (${filter.count})`}
          </Text>
        </TouchableOpacity>
      ))}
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
