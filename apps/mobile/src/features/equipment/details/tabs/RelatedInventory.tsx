import { Feather } from "@expo/vector-icons";
import type { Inventory } from "@pin/contracts/entities";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { InventoryCard } from "src/features/inventory";
import useEquipmentInventory from "src/hooks/equipment/useEquipmentInventory";
import { useThemeColors } from "src/hooks/useThemeColors";

interface RelatedInventoryProps {
  equipmentId: string;
}

export default function RelatedInventory({
  equipmentId,
}: RelatedInventoryProps) {
  const Colors = useThemeColors();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const {
    inventory,
    isLoading,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useEquipmentInventory(equipmentId);

  const filteredInventory = useMemo(() => {
    if (!searchQuery.trim()) {
      return inventory;
    }

    const query = searchQuery.toLowerCase();
    return inventory.filter((item) => {
      return (
        item.name?.toLowerCase().includes(query) ||
        item.internalId?.toLowerCase().includes(query) ||
        item.category?.name?.toLowerCase().includes(query) ||
        item.supplier?.name?.toLowerCase().includes(query) ||
        item.physicalLocation?.toLowerCase().includes(query)
      );
    });
  }, [inventory, searchQuery]);

  const handleInventoryPress = (inventory: Inventory) => {
    router.push(`/(protected)/inventory/${inventory.id}`);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const renderItem = ({ item }: { item: Inventory }) => {
    return (
      <InventoryCard
        key={item.id}
        item={item}
        onPress={() => handleInventoryPress(item)}
      />
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: Colors.ui.background }]}>
      {inventory.length > 0 && (
        <View
          style={[styles.searchContainer, { backgroundColor: Colors.ui.card }]}
        >
          <Feather
            name="search"
            size={18}
            color={Colors.ui.textSecondary}
            style={styles.searchIcon}
          />
          <TextInput
            style={[styles.searchInput, { color: Colors.ui.text }]}
            placeholder="Search parts..."
            placeholderTextColor={Colors.ui.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {searchQuery.length > 0 && (
            <Feather
              name="x"
              size={18}
              color={Colors.ui.textSecondary}
              style={styles.clearIcon}
              onPress={() => setSearchQuery("")}
            />
          )}
        </View>
      )}
      <FlatList<Inventory>
        style={styles.list}
        contentContainerStyle={[
          styles.listContent,
          inventory.length === 0 && styles.emptyListContainer,
        ]}
        data={filteredInventory}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        keyboardDismissMode="on-drag"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            progressViewOffset={15}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={null}
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.emptyContainer}>
              <View
                style={[
                  styles.iconContainer,
                  { backgroundColor: Colors.ui.separator },
                ]}
              >
                <Feather name="box" size={40} color={Colors.ui.textSecondary} />
              </View>
              <Text style={[styles.title, { color: Colors.ui.text }]}>
                {searchQuery ? "No matching parts" : "No Related Inventory"}
              </Text>
              <Text
                style={[styles.description, { color: Colors.ui.textSecondary }]}
              >
                {searchQuery
                  ? "Try adjusting your search."
                  : "This equipment has no inventory associated with it."}
              </Text>
            </View>
          ) : null
        }
        ListFooterComponent={
          isFetchingNextPage ? (
            <View style={styles.loadingFooter}>
              <ActivityIndicator size="small" color={Colors.ui.textSecondary} />
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    paddingHorizontal: 10,
    overflow: "hidden",
  },
  searchIcon: {
    marginRight: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: Platform.OS === "ios" ? 8 : 6,
  },
  clearIcon: {
    marginLeft: 6,
    padding: 4,
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    gap: 12,
    paddingBottom: 80,
  },
  emptyListContainer: {
    flexGrow: 1,
  },
  emptyContainer: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: 100,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    lineHeight: 22,
    textAlign: "center",
  },
  loadingFooter: {
    paddingVertical: 20,
    alignItems: "center",
  },
});
