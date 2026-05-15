import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { HeaderLeft } from "shared/components/navigation/HeaderLeft";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import {
  useIncidentActiveFilterCount,
  useIncidentHasActiveFilters,
} from "src/stores/incidentFiltersStore";

interface IncidentsHeaderProps {
  onFiltersPress: () => void;
}

export default function IncidentsHeader({
  onFiltersPress,
}: IncidentsHeaderProps) {
  const router = useRouter();
  const Colors = useThemeColors();
  const hasActiveFilters = useIncidentHasActiveFilters();
  const filterCount = useIncidentActiveFilterCount();

  const handleSearchPress = () => {
    mixpanel.track("Incidents Header Action", { action: "search" });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/(protected)/(tabs)/more/incidents/searchIncidents");
  };

  const handleFiltersPress = () => {
    mixpanel.track("Incidents Header Action", { action: "filters" });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onFiltersPress();
  };

  return (
    <View
      style={[
        styles.headerContainer,
        { backgroundColor: Colors.ui.background },
      ]}
    >
      <View style={styles.filtersRow}>
        <View style={styles.titleContainer}>
          <HeaderLeft />
          <Text style={[styles.title, { color: Colors.ui.text }]}>
            Incidents
          </Text>
        </View>
        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            style={styles.searchButton}
            onPress={handleSearchPress}
            activeOpacity={0.7}
          >
            <Ionicons
              name="search-outline"
              size={25}
              color={Colors.ui.textMuted}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.filtersButton}
            onPress={handleFiltersPress}
            activeOpacity={0.7}
          >
            <Ionicons
              name="funnel-outline"
              size={22}
              color={Colors.ui.textMuted}
            />
            {hasActiveFilters && filterCount > 0 && (
              <View
                style={[
                  styles.filterBadge,
                  { backgroundColor: Colors.blue.medium },
                ]}
              >
                <Text style={styles.filterBadgeText}>{filterCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    paddingHorizontal: 16,
  },
  filtersRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    minHeight: 40,
  },
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
  },
  buttonsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  searchButton: {
    justifyContent: "center",
    alignItems: "center",
    padding: 4,
  },
  filtersButton: {
    justifyContent: "center",
    alignItems: "center",
    padding: 4,
  },
  filterBadge: {
    position: "absolute",
    top: 0,
    right: -4,
    borderRadius: 4,
    minWidth: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  filterBadgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "600",
  },
});
