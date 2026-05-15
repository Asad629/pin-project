import { Feather } from "@expo/vector-icons";
import type { LocationData } from "@pin/contracts/entities";
import { useNavigation } from "@react-navigation/native";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Spinner } from "shared/components";
import LocationCard from "src/features/equipment/components/LocationCard";
import useLocationList from "src/hooks/locations/useLocationList";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";

export default function LocationsScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const Colors = useThemeColors();
  const [refreshing, setRefreshing] = useState(false);

  const {
    locations,
    isLoading,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useLocationList();

  const handleSearchPress = useCallback(() => {
    router.push("/(protected)/(tabs)/more/searchLocations");
  }, [router]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          onPress={handleSearchPress}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Feather name="search" size={22} color={Colors.ui.textMuted} />
        </Pressable>
      ),
    });
  }, [navigation, handleSearchPress, Colors.ui.textMuted]);

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Locations" });
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const handleLocationPress = (location: LocationData) => {
    router.push(`/locations/${location.id}`);
  };

  if (isLoading && !refreshing) {
    return <Spinner />;
  }

  return (
    <FlatList
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      style={[styles.container, { backgroundColor: Colors.ui.background }]}
      contentContainerStyle={styles.listContainer}
      data={locations}
      keyExtractor={(item) => item.id}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
      onEndReached={handleLoadMore}
      onEndReachedThreshold={0.5}
      ListEmptyComponent={
        <View style={styles.emptyContainer}>
          <Feather name="map-pin" size={48} color={Colors.ui.textSecondary} />
          <Text style={[styles.emptyTitle, { color: Colors.ui.text }]}>
            No locations
          </Text>
          <Text
            style={[styles.emptySubtitle, { color: Colors.ui.textSecondary }]}
          >
            No locations available
          </Text>
        </View>
      }
      ListFooterComponent={
        isFetchingNextPage ? (
          <View style={styles.loadingFooter}>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 80,
    gap: 12,
  },
  emptyContainer: {
    paddingTop: 100,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: "center",
  },
  loadingFooter: {
    paddingVertical: 20,
    alignItems: "center",
  },
});
