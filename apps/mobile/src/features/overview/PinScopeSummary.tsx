import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useIsDarkMode, useThemeColors } from "src/hooks/useThemeColors";

import type { OwnershipCounts } from "@pin/contracts/pins";
import { mixpanel } from "src/mixpanel";
import { useIsIncidentsTeamMember } from "src/stores";
import {
  useFiltersActions,
  type OwnershipFilter,
} from "src/stores/filtersStore";
import { useScope } from "src/stores/userProfileStore";

interface PinScopeCardProps {
  filter: OwnershipFilter;
  iconName: string;
  label: string;
  count: number;
  tabName: string;
  iconColor: string;
  backgroundColor?: string;
  labelColor?: string;
  countColor?: string;
  onPress?: () => void;
}

const PinScopeCard = ({
  filter,
  iconName,
  label,
  count,
  tabName,
  iconColor,
  backgroundColor,
  labelColor,
  countColor,
  onPress,
}: PinScopeCardProps) => {
  const Colors = useThemeColors();
  const isDarkMode = useIsDarkMode();
  const router = useRouter();
  const { setActiveOwnershipFilter } = useFiltersActions();

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      setActiveOwnershipFilter(filter);
      mixpanel.track("Overview Tab Clicked", { tab: tabName, count });
      router.push("/(protected)/(tabs)/pins");
    }
  };

  const cardContent = (
    <View style={styles.cardContent}>
      <View style={styles.cardHeader}>
        <Ionicons name={iconName as any} size={20} color={iconColor} />
        <Text
          style={[styles.cardCount, { color: countColor ?? Colors.ui.text }]}
        >
          {count}
        </Text>
      </View>
      <View style={styles.cardFooter}>
        <Text
          style={[
            styles.cardLabel,
            { color: labelColor ?? Colors.ui.textSecondary },
          ]}
        >
          {label}
        </Text>
      </View>
    </View>
  );

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: backgroundColor ?? Colors.ui.card,
          borderColor: isDarkMode ? Colors.ui.border : "transparent",
        },
      ]}
      onPress={handlePress}
      activeOpacity={0.8}
    >
      {cardContent}
    </TouchableOpacity>
  );
};

interface PinScopeSummaryProps {
  counts: OwnershipCounts;
  incidentCount: number;
}

const PinScopeSummary = ({ counts, incidentCount }: PinScopeSummaryProps) => {
  const Colors = useThemeColors();
  const isDarkMode = useIsDarkMode();
  const isIncidentsTeamMember = useIsIncidentsTeamMember();
  const scope = useScope();
  const router = useRouter();

  const showIncidentsCard = isIncidentsTeamMember || incidentCount > 0;

  const handleIncidentsPress = () => {
    mixpanel.track("Overview Tab Clicked", { tab: "Incidents" });
    router.push("/(protected)/(tabs)/more/incidents");
  };

  const cards: PinScopeCardProps[] = [];

  if (showIncidentsCard) {
    cards.push({
      filter: "team",
      iconName: "shield-outline",
      label: "Incidents",
      count: incidentCount,
      tabName: "Incidents",
      iconColor: isDarkMode ? Colors.red.medium : Colors.white,
      backgroundColor: isDarkMode ? Colors.iconBg.red : Colors.red.medium,
      labelColor: isDarkMode ? Colors.ui.textSecondary : Colors.white,
      countColor: isDarkMode ? Colors.ui.text : Colors.white,
      onPress: handleIncidentsPress,
    });
  }

  cards.push({
    filter: "assigned",
    iconName: "person",
    label: "My Pins",
    count: counts.assigned,
    tabName: "My Pins",
    iconColor: isDarkMode ? Colors.ui.textMuted : Colors.white,
    backgroundColor: isDarkMode ? Colors.iconBg.gray : Colors.gray.darkest,
    labelColor: isDarkMode ? Colors.ui.textSecondary : Colors.white,
    countColor: isDarkMode ? Colors.ui.text : Colors.white,
  });

  cards.push({
    filter: "following",
    iconName: "eye",
    label: "Following",
    count: counts.following,
    tabName: "Following",
    iconColor: isDarkMode ? Colors.blue.medium : Colors.white,
    backgroundColor: isDarkMode ? Colors.iconBg.blue : Colors.blue.medium,
    labelColor: isDarkMode ? Colors.ui.textSecondary : Colors.white,
    countColor: isDarkMode ? Colors.ui.text : Colors.white,
  });

  if (scope !== "OWN") {
    cards.push({
      filter: "team",
      iconName: "people",
      label: "Team Pins",
      count: counts.team,
      tabName: "Team Pins",
      iconColor: isDarkMode ? Colors.yellow.medium : Colors.white,
      backgroundColor: isDarkMode ? Colors.iconBg.orange : Colors.orange.medium,
      labelColor: isDarkMode ? Colors.ui.textSecondary : Colors.white,
      countColor: isDarkMode ? Colors.ui.text : Colors.white,
    });
  }

  const topRow = cards.slice(0, 2);
  const bottomRow = cards.slice(2);

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {topRow.map((card) => (
          <View key={card.tabName} style={styles.flexItem}>
            <PinScopeCard {...card} />
          </View>
        ))}
      </View>
      {bottomRow.length > 0 && (
        <View style={styles.row}>
          {bottomRow.map((card) => (
            <View key={card.tabName} style={styles.flexItem}>
              <PinScopeCard {...card} />
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    marginHorizontal: -4,
    marginBottom: 8,
  },
  flexItem: {
    flex: 1,
    paddingHorizontal: 4,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
  },
  cardContent: {
    flex: 1,
    paddingTop: 12,
    paddingBottom: 16,
    paddingHorizontal: 14,
    justifyContent: "space-between",
    gap: 10,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardFooter: {
    gap: 4,
  },
  cardCount: {
    fontSize: 28,
    fontWeight: "700",
  },
  cardLabel: {
    fontSize: 13,
    fontWeight: "500",
  },
});

export default PinScopeSummary;
