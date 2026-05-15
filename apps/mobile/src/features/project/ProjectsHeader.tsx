import { Feather, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { HeaderLeft } from "shared/components";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";

interface ProjectsHeaderProps {
  onFiltersPress?: () => void;
  hasActiveFilters?: boolean;
  filterCount?: number;
}

export default function ProjectsHeader({
  onFiltersPress,
  hasActiveFilters = false,
  filterCount = 0,
}: ProjectsHeaderProps) {
  const router = useRouter();
  const Colors = useThemeColors();

  return (
    <View
      style={[
        styles.headerContainer,
        { backgroundColor: Colors.ui.background },
      ]}
    >
      <View style={styles.row}>
        <HeaderLeft />
        <View style={styles.titleContainer}>
          <Text style={[styles.title, { color: Colors.ui.text }]}>
            Projects
          </Text>
        </View>
        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => {
              mixpanel.track("Project Header Action", { action: "create" });
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push("/(protected)/projects/new");
            }}
            activeOpacity={0.7}
          >
            <Feather name="plus" size={26} color={Colors.ui.textSecondary} />
          </TouchableOpacity>
          {onFiltersPress ? (
            <TouchableOpacity
              style={styles.filtersButton}
              onPress={() => {
                mixpanel.track("Project Header Action", { action: "filters" });
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                onFiltersPress();
              }}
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
                  <Text
                    style={[styles.filterBadgeText, { color: Colors.white }]}
                  >
                    {filterCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  titleContainer: {
    flex: 1,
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
  addButton: {
    justifyContent: "center",
    alignItems: "center",
    padding: 6,
  },
  filtersButton: {
    justifyContent: "center",
    alignItems: "center",
    padding: 8,
  },
  filterBadge: {
    position: "absolute",
    top: 2,
    right: 2,
    borderRadius: 4,
    minWidth: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
  },
  filterBadgeText: {
    fontSize: 11,
    fontWeight: "600",
  },
});
