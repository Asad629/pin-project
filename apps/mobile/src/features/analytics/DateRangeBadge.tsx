import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { DateRange } from "shared/types";
import { useThemeColors } from "src/hooks/useThemeColors";
import DateRangeSelectorModal from "./DateRangeSelectorModal";

interface DateRangeBadgeProps {
  selectedRange: DateRange;
  onRangeChange: (range: DateRange) => void;
}

const getDateRangeLabel = (range: DateRange): string => {
  switch (range.option) {
    case "today":
      return "Today";
    case "last7days":
      return "Last 7 days";
    case "last30days":
      return "Last 30 days";
    case "custom":
      if (range.startDate && range.endDate) {
        const currentYear = new Date().getFullYear();
        const startYear = range.startDate.getFullYear();
        const endYear = range.endDate.getFullYear();

        const showYear = startYear !== currentYear || endYear !== currentYear;

        const dateFormat = showYear
          ? {
              month: "short" as const,
              day: "numeric" as const,
              year: "2-digit" as const,
            }
          : { month: "short" as const, day: "numeric" as const };

        const start = range.startDate.toLocaleDateString("en-US", dateFormat);
        const end = range.endDate.toLocaleDateString("en-US", dateFormat);
        return `${start} - ${end}`;
      }
      return "Custom Range";
    default:
      return "Last 7 days";
  }
};

export const DateRangeBadge = ({
  selectedRange,
  onRangeChange,
}: DateRangeBadgeProps) => {
  const Colors = useThemeColors();
  const [modalVisible, setModalVisible] = useState(false);

  const handleApply = (range: DateRange) => {
    onRangeChange(range);
    setModalVisible(false);
  };

  return (
    <>
      <TouchableOpacity
        style={[
          styles.badge,
          {
            backgroundColor: Colors.blue.light,
            borderColor: Colors.blue.medium,
          },
        ]}
        onPress={() => setModalVisible(true)}
      >
        <View style={styles.badgeContent}>
          <Ionicons
            name="calendar-outline"
            size={16}
            color={Colors.blue.medium}
          />
          <Text style={[styles.badgeText, { color: Colors.blue.medium }]}>
            {getDateRangeLabel(selectedRange)}
          </Text>
          <Ionicons name="chevron-down" size={14} color={Colors.blue.medium} />
        </View>
      </TouchableOpacity>

      <DateRangeSelectorModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onApply={handleApply}
        currentSelection={selectedRange}
      />
    </>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
  },
  badgeContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  badgeText: {
    fontSize: 14,
    fontWeight: "500",
  },
});

export default DateRangeBadge;
