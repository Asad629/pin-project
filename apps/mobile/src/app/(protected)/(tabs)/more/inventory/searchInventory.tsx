import type { Inventory } from "@pin/contracts/entities";
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { ActivityIndicator, FlatList, View } from "react-native";
import { Spinner } from "shared/components";
import { InventoryCard } from "src/features/inventory";
import { useInventorySearch } from "src/hooks";
import useSearchHeader from "src/hooks/shared/useSearchHeader";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import SearchEmptyState from "src/shared/components/SearchEmptyState";
import { searchStyles } from "src/shared/styles/searchStyles";

export default function SearchInventory() {
  const Colors = useThemeColors();
  const router = useRouter();

  const {
    searchQuery,
    setSearchQuery,
    searchResults,
    isLoading,
    hasQuery,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInventorySearch();

  useSearchHeader({
    placeholder: "Search inventory",
    title: "Search Inventory",
    searchQuery,
    setSearchQuery,
  });

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Inventory Search" });
  }, []);

  const handleInventoryPress = (inventory: Inventory) => {
    mixpanel.track("Inventory Search Result Selected", {
      inventoryId: inventory.id,
      inventoryName: inventory.name,
      searchQuery,
    });
    router.push(`/(protected)/inventory/${inventory.id}` as any);
  };

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const isInitialFetch = isLoading && searchResults.length === 0;

  return (
    <FlatList<Inventory>
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      style={[
        searchStyles.container,
        { backgroundColor: Colors.ui.background },
      ]}
      contentContainerStyle={searchStyles.listContent}
      data={hasQuery ? searchResults : []}
      keyExtractor={(item) => item.id}
      onEndReached={handleLoadMore}
      onEndReachedThreshold={0.5}
      ListEmptyComponent={
        !isInitialFetch ? (
          <SearchEmptyState
            hasQuery={hasQuery}
            searchQuery={searchQuery}
            entityName="inventory"
            searchHint="Search by name, category, supplier or equipment"
          />
        ) : (
          <View style={searchStyles.loadingContainer}>
            <Spinner />
          </View>
        )
      }
      ListFooterComponent={
        isFetchingNextPage ? (
          <View style={searchStyles.loadingFooter}>
            <ActivityIndicator size="small" color={Colors.ui.textSecondary} />
          </View>
        ) : null
      }
      renderItem={({ item }) => (
        <InventoryCard item={item} onPress={() => handleInventoryPress(item)} />
      )}
    />
  );
}
