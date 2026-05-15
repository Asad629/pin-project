import React from "react";
import { StyleSheet, View } from "react-native";
import SearchInput from "shared/components/ui/SearchInput";
import { useThemeColors } from "src/hooks/useThemeColors";

interface ChatListHeaderProps {
  onSearchPress: () => void;
  filterTabs: React.ReactNode;
}

export default function ChatListHeader({
  onSearchPress,
  filterTabs,
}: ChatListHeaderProps) {
  const themeColors = useThemeColors();
  return (
    <View
      style={[styles.container, { backgroundColor: themeColors.ui.background }]}
    >
      <SearchInput
        placeholder="Search messages"
        onPress={onSearchPress}
        style={styles.searchInput}
      />
      {filterTabs}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
  searchInput: {
    marginBottom: 8,
  },
});
