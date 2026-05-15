import { Feather } from "@expo/vector-icons";
import type { Pin } from "@pin/contracts/entities";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import { formatRecurrenceSummary } from "src/shared/recurringPins";
import { useTimezone } from "src/stores/tenantStore";

interface CloningFromCardProps {
  pinDetails: Pin | null | undefined;
}

const CloningFromCard = ({ pinDetails }: CloningFromCardProps) => {
  const Colors = useThemeColors();
  const timezone = useTimezone();

  if (!pinDetails) return null;

  return (
    <View style={[styles.container, { backgroundColor: Colors.iconBg.blue }]}>
      <View style={styles.iconContainer}>
        <Feather name="copy" size={20} color={Colors.blue.medium} />
      </View>
      <View style={styles.content}>
        <Text style={[styles.label, { color: Colors.blue.medium }]}>
          CLONING FROM
        </Text>
        <Text style={[styles.title, { color: Colors.ui.text }]}>
          {pinDetails.title}
        </Text>
        <Text style={[styles.subtitle, { color: Colors.ui.textSecondary }]}>
          {formatRecurrenceSummary(
            pinDetails.recurrence,
            false,
            true,
            timezone,
            pinDetails.dueDateTime,
          ) || "One-time"}
          {pinDetails.department?.name
            ? ` · ${pinDetails.department.name}`
            : ""}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-start",
    borderRadius: 10,
    padding: 16,
    gap: 12,
  },
  iconContainer: {
    alignItems: "center",
    justifyContent: "flex-start",
  },
  content: {
    flex: 1,
    gap: 4,
  },
  label: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
  },
  subtitle: {
    fontSize: 13,
    fontWeight: "500",
  },
});

export default CloningFromCard;
