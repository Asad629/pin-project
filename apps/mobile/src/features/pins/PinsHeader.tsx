import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { memo, useMemo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Animated, { FadeIn, FadeOut, Layout } from "react-native-reanimated";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import { useScope } from "src/stores";
import {
  OWNERSHIP_OPTIONS,
  useActiveFilterCount,
  useActiveOwnershipFilter,
  useFiltersActions,
  useHasActiveFilters,
  type OwnershipFilter,
} from "src/stores/filtersStore";
import { getOwnershipCount } from "./utils";

interface PinsHeaderProps {
  onFiltersPress: () => void;
  ownershipCounts?: {
    assigned: number;
    following: number;
    created: number;
    unassigned: number;
    team: number;
  };
}

const ScopeTabs = memo(
  ({
    scopeOptions,
    activeOwnershipFilter,
    getCountForScope,
    onScopeChange,
  }: {
    scopeOptions: Array<{ value: OwnershipFilter; label: string }>;
    activeOwnershipFilter: OwnershipFilter;
    getCountForScope: (scope: OwnershipFilter) => number;
    onScopeChange: (scope: OwnershipFilter) => void;
  }) => {
    const Colors = useThemeColors();
    return (
      <Animated.View
        entering={FadeIn.duration(150)}
        exiting={FadeOut.duration(100)}
        layout={Layout.duration(150)}
        style={styles.scopeTabsContainer}
      >
        {scopeOptions.map((option) => {
          const isActive = activeOwnershipFilter === option.value;
          const count = getCountForScope(option.value);

          return (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.scopeTab,
                { backgroundColor: Colors.ui.separator },
                isActive && { backgroundColor: Colors.ui.text },
              ]}
              onPress={() => onScopeChange(option.value)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.scopeTabLabel,
                  { color: Colors.ui.textSecondary },
                  isActive && { color: Colors.white },
                ]}
              >
                {option.label}
              </Text>
              <Text
                style={[
                  styles.scopeTabCount,
                  { color: Colors.ui.textMuted },
                  isActive && { color: Colors.white },
                ]}
              >
                {count}
              </Text>
            </TouchableOpacity>
          );
        })}
      </Animated.View>
    );
  },
);

export default function PinsHeader({
  onFiltersPress,
  ownershipCounts,
}: PinsHeaderProps) {
  const Colors = useThemeColors();
  const router = useRouter();
  const activeOwnershipFilter = useActiveOwnershipFilter();
  const { setActiveOwnershipFilter } = useFiltersActions();
  const scope = useScope();
  const hasActiveFilters = useHasActiveFilters();
  const filterCount = useActiveFilterCount();

  const scopeOptions = useMemo(
    () => [
      ...OWNERSHIP_OPTIONS[
        scope === "ALL" ? "ALL" : scope === "OWN" ? "OWN" : "TEAMS"
      ],
    ],
    [scope],
  );

  const getCountForScope = (scope: OwnershipFilter): number =>
    getOwnershipCount(ownershipCounts, scope);

  const handleScopeChange = (scope: OwnershipFilter) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    mixpanel.track("Scope Changed", { scope });
    setActiveOwnershipFilter(scope);
  };

  const handleSearchPress = () => {
    mixpanel.track("Pins Header Action", { action: "search" });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/(protected)/(tabs)/pins/searchPins");
  };

  const handleFiltersPress = () => {
    mixpanel.track("Pins Header Action", { action: "filters" });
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
      <Animated.View
        entering={FadeIn.duration(150)}
        exiting={FadeOut.duration(100)}
        style={styles.filtersRow}
      >
        <View style={styles.titleContainer}>
          <Text style={[styles.title, { color: Colors.ui.text }]}>Pins</Text>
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
              color={Colors.ui.textSecondary}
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
              color={Colors.ui.textSecondary}
            />
            {hasActiveFilters && filterCount > 0 && (
              <View
                style={[
                  styles.filterBadge,
                  { backgroundColor: Colors.blue.medium },
                ]}
              >
                <Text style={[styles.filterBadgeText, { color: Colors.white }]}>
                  {filterCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </Animated.View>

      <ScopeTabs
        scopeOptions={scopeOptions}
        activeOwnershipFilter={activeOwnershipFilter}
        getCountForScope={getCountForScope}
        onScopeChange={handleScopeChange}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    paddingHorizontal: 16,
  },
  scopeTabsContainer: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  scopeTab: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 7,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  scopeTabLabel: {
    fontSize: 13,
    fontWeight: "500",
    marginBottom: 2,
  },
  scopeTabCount: {
    fontSize: 12,
    fontWeight: "600",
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
    fontSize: 11,
    fontWeight: "600",
  },
});
