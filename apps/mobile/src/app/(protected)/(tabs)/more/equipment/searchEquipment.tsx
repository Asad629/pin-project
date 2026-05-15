import type { Equipment } from "@pin/contracts/entities";
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { ActivityIndicator, FlatList, View } from "react-native";
import { Spinner } from "shared/components";
import EquipmentCard from "src/features/equipment/components/EquipmentCard";
import useEquipmentSearch from "src/hooks/equipment/useEquipmentSearch";
import useSearchHeader from "src/hooks/shared/useSearchHeader";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import SearchEmptyState from "src/shared/components/SearchEmptyState";
import { searchStyles } from "src/shared/styles/searchStyles";

export default function SearchEquipment() {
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
  } = useEquipmentSearch();

  useSearchHeader({
    placeholder: "Search equipment",
    title: "Search Equipment",
    searchQuery,
    setSearchQuery,
  });

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Equipment Search" });
  }, []);

  const handleEquipmentPress = (equipment: Equipment) => {
    mixpanel.track("Equipment Search Result Selected", {
      equipmentId: equipment.id,
      equipmentName: equipment.name,
      searchQuery,
    });
    router.push(`/(protected)/equipment/${equipment.id}` as any);
  };

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const isInitialFetch = isLoading && searchResults.length === 0;

  return (
    <FlatList<Equipment>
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
            entityName="equipment"
            searchHint="Search by name, serial number, or location"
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
        <EquipmentCard
          equipment={item}
          onPress={() => handleEquipmentPress(item)}
        />
      )}
    />
  );
}
