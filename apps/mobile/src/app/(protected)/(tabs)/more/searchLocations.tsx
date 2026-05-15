import type { LocationData } from "@pin/contracts/entities";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, FlatList, View } from "react-native";
import { Spinner } from "shared/components";
import LocationCard from "src/features/equipment/components/LocationCard";
import useLocationSearch from "src/hooks/locations/useLocationSearch";
import useSearchHeader from "src/hooks/shared/useSearchHeader";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import SearchEmptyState from "src/shared/components/SearchEmptyState";
import { searchStyles } from "src/shared/styles/searchStyles";

export default function SearchLocationsScreen() {
  const router = useRouter();
  const Colors = useThemeColors();

  const {
    searchQuery,
    setSearchQuery,
    searchResults,
    isLoading,
    hasQuery,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useLocationSearch();

  useSearchHeader({
    placeholder: "Search locations",
    title: "Search Locations",
    searchQuery,
    setSearchQuery,
  });

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Locations Search" });
  }, []);

  const handleLocationPress = (location: LocationData) => {
    router.push(`/locations/${location.id}`);
  };

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const isInitialFetch = isLoading && searchResults.length === 0;

  return (
    <FlatList<LocationData>
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      style={[
        searchStyles.container,
        { backgroundColor: Colors.ui.background },
      ]}
      contentContainerStyle={{ padding: 16, paddingBottom: 80, gap: 12 }}
      data={hasQuery ? searchResults : []}
      keyExtractor={(item) => item.id}
      onEndReached={handleLoadMore}
      onEndReachedThreshold={0.5}
      ListEmptyComponent={
        !isInitialFetch ? (
          <SearchEmptyState
            hasQuery={hasQuery}
            searchQuery={searchQuery}
            entityName="locations"
            searchHint="Search by name or address"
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
        <LocationCard
          location={item}
          equipmentCount={item.equipmentCount || 0}
          pinsCount={item.pinsCount || 0}
          onPress={() => handleLocationPress(item)}
        />
      )}
    />
  );
}
