import { useMemo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { ColorPalette } from "shared/colors";
import { useThemeColors } from "src/hooks/useThemeColors";

interface NotificationFiltersProps {
  showUnreadOnly: boolean;
  onUnreadToggle: () => void;
}

const NotificationFilters = ({
  showUnreadOnly,
  onUnreadToggle,
}: NotificationFiltersProps) => {
  const colors = useThemeColors();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.filterContainer}>
      <TouchableOpacity
        style={[
          styles.filterButton,
          showUnreadOnly && styles.filterButtonActive,
        ]}
        onPress={onUnreadToggle}
      >
        <Text
          style={[styles.filterText, showUnreadOnly && styles.filterTextActive]}
        >
          Unread
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    filterContainer: {
      flexDirection: "row",
      gap: 12,
    },
    filterButton: {
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.gray.divider,
      paddingHorizontal: 10,
      paddingVertical: 4,
      alignItems: "center",
    },
    filterButtonActive: {
      backgroundColor: colors.blue.light,
    },
    filterText: {
      color: colors.gray.medium,
      fontSize: 14,
      fontWeight: "400",
    },
    filterTextActive: {
      color: colors.blue.medium,
      fontWeight: "500",
    },
  });

export default NotificationFilters;
