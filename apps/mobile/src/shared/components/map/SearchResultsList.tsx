import React, { useMemo } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { ColorPalette } from "shared/colors";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useLevels } from "src/stores/tenantStore";
import { getLevelShortName } from "src/utils/levels";

interface SearchResultsListProps {
  searchResults?: any[];
  onResultPress: (result: any) => void;
  isSearching?: boolean;
}

const SearchResultsList = ({
  searchResults = [],
  onResultPress,
  isSearching = false,
}: SearchResultsListProps) => {
  const levels = useLevels();
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);

  if (isSearching && searchResults.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={colors.gray.medium} />
          <Text style={dynamicStyles.loadingText}>Searching...</Text>
        </View>
      </View>
    );
  }

  if (searchResults.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <FlatList
        style={styles.resultsList}
        data={searchResults}
        renderItem={({ item }) => (
          <Pressable
            style={styles.resultItem}
            onPress={() => onResultPress(item)}
          >
            <Text style={styles.resultName}>{item.name}</Text>
            {item.levelIds?.[0] && (
              <Text style={dynamicStyles.levelShortName}>
                {getLevelShortName(item.levelIds[0], levels)}
              </Text>
            )}
          </Pressable>
        )}
        keyExtractor={(item, index) => item.id || `search-result-${index}`}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    levelShortName: {
      fontSize: 14,
      fontWeight: "400",
      color: colors.gray.medium,
    },
    loadingText: {
      fontSize: 14,
      color: colors.gray.medium,
    },
  });

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: "white",
    maxHeight: 200,
    zIndex: 1000,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  resultsList: {
    maxHeight: 200,
    backgroundColor: "white",
  },
  resultItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f5f5f5",
  },
  resultName: {
    fontSize: 14,
    fontWeight: "500",
    color: "#1a1a1a",
    flex: 1,
    marginRight: 12,
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    gap: 8,
  },
});

export default SearchResultsList;
