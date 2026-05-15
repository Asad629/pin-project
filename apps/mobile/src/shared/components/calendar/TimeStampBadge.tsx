import React, { useMemo } from "react";
import { StyleSheet, Text, View, ViewStyle } from "react-native";
import type { ColorPalette } from "shared/colors";
import { formatHourAndMinute, formatMonthAndDay } from "shared/utils";
import { useThemeColors } from "src/hooks/useThemeColors";

interface TimeStampBadgeProps {
  date: string | Date;
  style?: ViewStyle;
  noContainer?: boolean;
  subtitle?: boolean;
}

const TimeStampBadge = ({
  date,
  style,
  noContainer,
  subtitle,
}: TimeStampBadgeProps) => {
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View
      style={[
        dynamicStyles.dateContainer,
        style,
        noContainer && styles.noContainer,
      ]}
    >
      <Text style={[styles.dateText, subtitle && dynamicStyles.subtitle]}>
        {formatMonthAndDay(date)}, {formatHourAndMinute(date)}
      </Text>
    </View>
  );
};

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    dateContainer: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 4,
      backgroundColor: colors.gray.lightest,
    },
    subtitle: {
      fontSize: 11,
      fontWeight: "300",
      color: colors.gray.medium,
    },
  });

const styles = StyleSheet.create({
  dateText: {
    fontSize: 11,
    color: "#999",
    fontWeight: "bold",
  },
  noContainer: {
    backgroundColor: "transparent",
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
});

export default TimeStampBadge;
