import { Feather } from "@expo/vector-icons";
import dayjs from "dayjs";
import React, { useCallback, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { DateWheelModal } from "shared/components/calendar/DateWheelModal";
import { useThemeColors } from "src/hooks/useThemeColors";
import type { DateRangeFilter } from "src/stores/filtersStore";

interface DateRangeFilterSectionProps {
  dateRange: DateRangeFilter;
  onDateRangeChange: (dateRange: DateRangeFilter) => void;
  onClearDateRange: () => void;
}

type DatePickerTarget = "from" | "to" | null;

const DateRangeFilterSection = ({
  dateRange,
  onDateRangeChange,
  onClearDateRange,
}: DateRangeFilterSectionProps) => {
  const Colors = useThemeColors();
  const [datePickerTarget, setDatePickerTarget] =
    useState<DatePickerTarget>(null);

  const hasAnyDate = dateRange.from !== null || dateRange.to !== null;

  const handleFromPress = useCallback(() => {
    setDatePickerTarget("from");
  }, []);

  const handleToPress = useCallback(() => {
    setDatePickerTarget("to");
  }, []);

  const handleDatePickerCancel = useCallback(() => {
    setDatePickerTarget(null);
  }, []);

  const handleDatePickerConfirm = useCallback(
    (selectedDate: Date) => {
      const isoDate = dayjs(selectedDate).startOf("day").toISOString();

      if (datePickerTarget === "from") {
        onDateRangeChange({
          from: isoDate,
          to: dateRange.to,
        });
      } else if (datePickerTarget === "to") {
        onDateRangeChange({
          from: dateRange.from,
          to: dayjs(selectedDate).endOf("day").toISOString(),
        });
      }

      setDatePickerTarget(null);
    },
    [datePickerTarget, dateRange, onDateRangeChange],
  );

  const formatDate = (isoDate: string | null): string => {
    if (!isoDate) return "mm/dd/yyyy";
    return dayjs(isoDate).format("MMM D, YYYY");
  };

  const getDatePickerValue = (): Date => {
    if (datePickerTarget === "from" && dateRange.from) {
      return new Date(dateRange.from);
    }
    if (datePickerTarget === "to" && dateRange.to) {
      return new Date(dateRange.to);
    }
    return new Date();
  };

  const getMinimumDate = (): Date | undefined => {
    if (datePickerTarget === "to" && dateRange.from) {
      return new Date(dateRange.from);
    }
    return undefined;
  };

  const getMaximumDate = (): Date | undefined => {
    if (datePickerTarget === "from" && dateRange.to) {
      return new Date(dateRange.to);
    }
    return new Date();
  };

  return (
    <View>
      <View style={styles.headerRow}>
        <Text style={[styles.sectionTitle, { color: Colors.ui.textMuted }]}>
          Date Range
        </Text>
        {hasAnyDate && (
          <TouchableOpacity
            onPress={onClearDateRange}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={[styles.clearText, { color: Colors.blue.medium }]}>
              Clear
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.dateButtonsContainer}>
        <View style={styles.dateButtonWrapper}>
          <TouchableOpacity
            style={[
              styles.dateButton,
              { backgroundColor: Colors.ui.separator },
              dateRange.from && { backgroundColor: Colors.blue.medium },
            ]}
            onPress={handleFromPress}
          >
            <Feather
              name="calendar"
              size={14}
              color={dateRange.from ? "#FFFFFF" : Colors.ui.textMuted}
            />
            <Text
              style={[
                styles.dateButtonValue,
                { color: Colors.ui.text },
                dateRange.from && styles.dateButtonValueActive,
              ]}
            >
              {formatDate(dateRange.from)}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.toLabel, { color: Colors.ui.textMuted }]}>to</Text>

        <View style={styles.dateButtonWrapper}>
          <TouchableOpacity
            style={[
              styles.dateButton,
              { backgroundColor: Colors.ui.separator },
              dateRange.to && { backgroundColor: Colors.blue.medium },
            ]}
            onPress={handleToPress}
          >
            <Feather
              name="calendar"
              size={14}
              color={dateRange.to ? "#FFFFFF" : Colors.ui.textMuted}
            />
            <Text
              style={[
                styles.dateButtonValue,
                { color: Colors.ui.text },
                dateRange.to && styles.dateButtonValueActive,
              ]}
            >
              {formatDate(dateRange.to)}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <DateWheelModal
        visible={datePickerTarget !== null}
        value={getDatePickerValue()}
        minimumDate={getMinimumDate()}
        maximumDate={getMaximumDate()}
        onCancel={handleDatePickerCancel}
        onConfirm={handleDatePickerConfirm}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "400",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  clearText: {
    fontSize: 13,
    fontWeight: "500",
  },
  dateButtonsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  toLabel: {
    fontSize: 13,
  },
  dateButtonWrapper: {
    flex: 1,
  },
  dateButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  dateButtonValue: {
    fontSize: 13,
  },
  dateButtonValueActive: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});

export default DateRangeFilterSection;
