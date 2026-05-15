import type { Inventory } from "@pin/contracts/entities";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
} from "react-native";
import { Spinner } from "shared/components";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import {
  useHasActiveInventoryFilters,
  useInventoryFiltersActions,
} from "stores/inventoryFiltersStore";
import EmptyInventoryList from "../components/EmptyInventoryList";
import InventoryCard from "../components/InventoryCard";

interface InventoryListProps {
  inventory: Inventory[];
  isLoading: boolean;
  refetch: () => Promise<any>;
  fetchNextPage: () => Promise<any>;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
}

export default function InventoryList({
  inventory,
  isLoading,
  refetch,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
}: InventoryListProps) {
  const router = useRouter();
  const Colors = useThemeColors();
  const hasActiveFilters = useHasActiveInventoryFilters();
  const { clearAllFilters } = useInventoryFiltersActions();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Inventory List" });
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleInventoryPress = (item: Inventory) => {
    mixpanel.track("Inventory Selected", {
      itemId: item.id,
      itemName: item.name,
      source: "inventory_list",
    });
    router.push(`/(protected)/inventory/${item.id}`);
  };

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const renderFooter = useCallback(() => {
    if (!isFetchingNextPage) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={Colors.blue.medium} />
      </View>
    );
  }, [isFetchingNextPage, Colors.blue.medium]);

  return (
    <View style={[styles.container, { backgroundColor: Colors.ui.background }]}>
      {isLoading && !refreshing && <Spinner overlay />}

      <FlatList<Inventory>
        data={inventory || []}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            progressViewOffset={15}
          />
        }
        contentContainerStyle={styles.listContainer}
        style={[styles.flatList, { backgroundColor: Colors.ui.background }]}
        ListEmptyComponent={
          !isLoading ? (
            <EmptyInventoryList
              hasActiveFilters={hasActiveFilters}
              onClearFilters={clearAllFilters}
            />
          ) : null
        }
        renderItem={({ item }) => (
          <InventoryCard
            item={item}
            onPress={() => handleInventoryPress(item)}
          />
        )}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flatList: {},
  listContainer: {
    paddingBottom: 160,
    padding: 12,
    gap: 8,
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: "center",
  },
});
