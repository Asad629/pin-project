import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import PageSheetModal from "shared/components/ui/PageSheetModal";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useLevels } from "src/stores/tenantStore";
import { getLevelShortName } from "src/utils/levels";

interface SearchResult {
  id: string;
  name: string;
  levelIds?: string[];
  [key: string]: any;
}

interface SearchResultsModalProps {
  isVisible: boolean;
  onDismiss: () => void;
  searchResults: SearchResult[];
  onResultPress: (result: SearchResult) => void;
  isSearching?: boolean;
  searchQuery: string;
  onSearchChange: (text: string) => void;
}

const SearchResultsModal = ({
  isVisible,
  onDismiss,
  searchResults,
  onResultPress,
  isSearching = false,
  searchQuery,
  onSearchChange,
}: SearchResultsModalProps) => {
  const Colors = useThemeColors();
  const levels = useLevels();
  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery);

  useEffect(() => {
    setLocalSearchQuery(searchQuery);
  }, [searchQuery]);

  const handleSearchChange = (text: string) => {
    setLocalSearchQuery(text);
    onSearchChange(text);
  };

  const handleResultPress = (result: SearchResult) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onResultPress(result);
    onDismiss();
  };

  const renderResultItem = ({ item }: { item: SearchResult }) => (
    <TouchableOpacity
      style={styles.resultRow}
      onPress={() => handleResultPress(item)}
      activeOpacity={0.6}
    >
      <View style={styles.resultIconContainer}>
        <Feather name="map-pin" size={16} color={Colors.ui.textMuted} />
      </View>
      <View style={styles.resultContent}>
        <Text
          style={[styles.resultName, { color: Colors.ui.text }]}
          numberOfLines={2}
        >
          {item.name}
        </Text>
        {item.levelIds?.[0] && (
          <Text
            style={[styles.levelText, { color: Colors.ui.textMuted }]}
            numberOfLines={1}
          >
            {getLevelShortName(item.levelIds[0], levels)}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <PageSheetModal
      visible={isVisible}
      onClose={onDismiss}
      title="Search Locations"
      showConfirmButton={false}
    >
      <View
        style={[
          styles.searchContainer,
          { backgroundColor: Colors.ui.separator },
        ]}
      >
        <Feather name="search" size={16} color={Colors.ui.textMuted} />
        <TextInput
          style={[styles.searchInput, { color: Colors.ui.text }]}
          placeholder="Search locations"
          placeholderTextColor={Colors.ui.textMuted}
          value={localSearchQuery}
          onChangeText={handleSearchChange}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          autoFocus
          multiline={false}
        />
        {localSearchQuery.length > 0 && (
          <TouchableOpacity
            onPress={() => {
              handleSearchChange("");
            }}
            style={styles.clearButton}
          >
            <Feather name="x" size={16} color={Colors.ui.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {isSearching && searchResults.length === 0 && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={Colors.ui.textMuted} />
          <Text style={[styles.loadingText, { color: Colors.ui.textMuted }]}>
            Searching...
          </Text>
        </View>
      )}

      {!isSearching &&
        searchResults.length === 0 &&
        localSearchQuery.length > 0 && (
          <View style={styles.emptyContainer}>
            <Feather name="search" size={48} color={Colors.ui.separator} />
            <Text style={[styles.emptyText, { color: Colors.ui.text }]}>
              No locations found
            </Text>
            <Text style={[styles.emptySubtext, { color: Colors.ui.textMuted }]}>
              Try a different search term
            </Text>
          </View>
        )}

      {!isSearching && localSearchQuery.length === 0 && (
        <View style={styles.emptyContainer}>
          <Feather name="map-pin" size={48} color={Colors.ui.separator} />
          <Text style={[styles.emptyText, { color: Colors.ui.text }]}>
            Search for locations
          </Text>
          <Text style={[styles.emptySubtext, { color: Colors.ui.textMuted }]}>
            Type to find locations on the map
          </Text>
        </View>
      )}

      {searchResults.length > 0 && (
        <FlatList
          data={searchResults}
          renderItem={renderResultItem}
          keyExtractor={(item, index) => item.id || `search-result-${index}`}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => (
            <View
              style={[styles.separator, { backgroundColor: Colors.ui.border }]}
            />
          )}
          contentContainerStyle={styles.listContent}
          style={styles.list}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
        />
      )}
    </PageSheetModal>
  );
};

const styles = StyleSheet.create({
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    marginTop: 12,
    marginBottom: 4,
    paddingHorizontal: 14,
    height: 44,
    borderRadius: 12,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    padding: 0,
    height: 44,
    lineHeight: 20,
  },
  clearButton: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 24,
    gap: 8,
  },
  loadingText: {
    fontSize: 14,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingHorizontal: 40,
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: "center",
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingTop: 4,
    paddingBottom: 50,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 52,
  },
  resultRow: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    minHeight: 56,
  },
  resultIconContainer: {
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    flexShrink: 0,
  },
  resultContent: {
    flex: 1,
    justifyContent: "center",
  },
  resultName: {
    fontSize: 16,
    fontWeight: "500",
    lineHeight: 22,
    marginBottom: 2,
  },
  levelText: {
    fontSize: 13,
    fontWeight: "400",
    marginTop: 2,
  },
});

export default SearchResultsModal;
