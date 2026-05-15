import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import type { SeriesInstanceFilter } from "@pin/contracts/series";
import { useThemeColors } from "src/hooks/useThemeColors";

interface InfoBoxProps {
  filter: SeriesInstanceFilter;
}

const InfoBox = ({ filter }: InfoBoxProps) => {
  const ThemeColors = useThemeColors();
  let icon: string;
  let title: string;
  let description: string;

  switch (filter) {
    case "active":
      icon = "clock";
      title = "Active Pins";
      description =
        "These pins have been created and are ready to be worked on.";
      break;
    case "scheduled":
      icon = "calendar";
      title = "Schedule Preview";
      description =
        "These dates show when pins will be created. Once created, they'll appear in your pin list.";
      break;
    default:
      return null;
  }

  return (
    <View
      style={[styles.infoBox, { backgroundColor: ThemeColors.blue.lightest }]}
    >
      <Feather name={icon as any} size={16} color={ThemeColors.blue.medium} />
      <View style={styles.infoTextContainer}>
        <Text style={[styles.infoTitle, { color: ThemeColors.blue.medium }]}>
          {title}
        </Text>
        <Text
          style={[styles.infoDescription, { color: ThemeColors.blue.medium }]}
        >
          {description}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginHorizontal: 16,
    marginTop: 4,
    marginBottom: 12,
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  infoTextContainer: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 4,
  },
  infoDescription: {
    fontSize: 12,
    lineHeight: 16,
  },
});

export default InfoBox;
