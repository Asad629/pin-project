import React, { memo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { ColorPalette } from "shared/colors";
import { useThemeColors } from "src/hooks/useThemeColors";

export type ChatFilterType = "all" | "direct" | "group" | "pins" | "incidents";

interface FilterOption {
  key: ChatFilterType;
  label: string;
  requiresIncidentAccess?: boolean;
}

const FILTERS: FilterOption[] = [
  { key: "all", label: "All" },
  { key: "direct", label: "Direct" },
  { key: "group", label: "Group" },
  { key: "pins", label: "Pins" },
  { key: "incidents", label: "Incidents", requiresIncidentAccess: true },
];

interface ChatFilterTabsProps {
  selectedFilter: ChatFilterType;
  onFilterChange: (filter: ChatFilterType) => void;
  unreadByType: Record<ChatFilterType, boolean>;
  hasIncidentAccess?: boolean;
}

const ChatFilterTabs = memo(function ChatFilterTabs({
  selectedFilter,
  onFilterChange,
  unreadByType,
  hasIncidentAccess = false,
}: ChatFilterTabsProps) {
  const themeColors = useThemeColors();
  const styles = createStyles(themeColors);
  const visibleFilters = FILTERS.filter(
    (f) => !f.requiresIncidentAccess || hasIncidentAccess,
  );
  const selectedBackgroundColor = themeColors.gray.darkest;
  const selectedTextColor = themeColors.ui.background;

  const tabs = visibleFilters.map(({ key, label }) => {
    const isSelected = selectedFilter === key;
    const hasUnread = unreadByType[key];

    return (
      <View key={key} style={styles.tabWrapper}>
        <TouchableOpacity
          onPress={() => onFilterChange(key)}
          style={[
            styles.tab,
            {
              backgroundColor: isSelected
                ? selectedBackgroundColor
                : themeColors.ui.separator,
            },
          ]}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.tabText,
              {
                color: isSelected
                  ? selectedTextColor
                  : themeColors.ui.textSecondary,
              },
            ]}
            numberOfLines={1}
          >
            {label}
          </Text>
        </TouchableOpacity>
        {hasUnread ? <View style={styles.dot} pointerEvents="none" /> : null}
      </View>
    );
  });

  return <View style={styles.container}>{tabs}</View>;
});

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container: {
      flexDirection: "row",
      paddingTop: 8,
      paddingBottom: 16,
      gap: 6,
    },
    tabWrapper: {
      flexGrow: 1,
    },
    tab: {
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 6,
      paddingHorizontal: 10,
      borderRadius: 8,
    },
    tabText: {
      fontSize: 13,
      fontWeight: "600",
    },
    dot: {
      position: "absolute",
      top: -4,
      right: -4,
      width: 12,
      height: 12,
      borderRadius: 6,
      backgroundColor: colors.red.notification,
    },
  });

export default ChatFilterTabs;
