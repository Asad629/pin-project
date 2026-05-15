import { Feather } from "@expo/vector-icons";
import React from "react";
import { Platform, StyleSheet, Text, TextInput, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import HeaderLeft from "./HeaderLeft";

interface HeaderWithSearchProps {
  title: string;
  searchPlaceholder: string;
  searchQuery: string;
  onSearchChange: (text: string) => void;
}

/**
 * A reusable header component that includes a title and search bar.
 * On iOS, this is used alongside native headerSearchBarOptions.
 * On Android, this provides a custom implementation that matches the iOS style.
 */
export default function HeaderWithSearch({
  title,
  searchPlaceholder,
  searchQuery,
  onSearchChange,
}: HeaderWithSearchProps) {
  const Colors = useThemeColors();

  if (Platform.OS === "ios") {
    return null; // iOS uses native headerSearchBarOptions
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerTop}>
        <HeaderLeft />
        <Text style={[styles.title, { color: Colors.ui.text }]}>{title}</Text>
      </View>
      <View
        style={[
          styles.searchContainer,
          { backgroundColor: Colors.gray.background },
        ]}
      >
        <Feather name="search" size={16} color={Colors.ui.textSecondary} />
        <TextInput
          style={[styles.searchInput, { color: Colors.ui.text }]}
          placeholder={searchPlaceholder}
          placeholderTextColor={Colors.ui.textSecondary}
          value={searchQuery}
          onChangeText={onSearchChange}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "column",
    justifyContent: "center",
    gap: 12,
    width: "100%",
    marginTop: 6,
    marginBottom: 12,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    padding: 0,
  },
});
