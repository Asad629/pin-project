import type { Equipment as EquipmentType } from "@pin/contracts/entities";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import EquipmentCard from "src/features/equipment/components/EquipmentCard";
import useLocationEquipment from "src/hooks/locations/useLocationEquipment";
import { useThemeColors } from "src/hooks/useThemeColors";

interface EquipmentTabProps {
  locationId: string;
}

export default function Equipment({ locationId }: EquipmentTabProps) {
  const Colors = useThemeColors();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const {
    equipment,
    isLoading,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useLocationEquipment(locationId);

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

  const handleEquipmentPress = (item: EquipmentType) => {
    router.push(`/(protected)/equipment/${item.id}`);
  };

  const renderItem = ({ item }: { item: EquipmentType }) => (
    <EquipmentCard
      equipment={item}
      onPress={() => handleEquipmentPress(item)}
    />
  );

  return (
    <FlatList
      style={[styles.container, { backgroundColor: Colors.ui.background }]}
      contentContainerStyle={[
        styles.listContainer,
        equipment.length === 0 && styles.emptyListContainer,
      ]}
      data={equipment}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      onEndReached={handleLoadMore}
      onEndReachedThreshold={0.5}
      showsVerticalScrollIndicator={false}
      ListEmptyComponent={
        !isLoading ? (
          <View style={styles.emptyContainer}>
            <Text
              style={[styles.emptyText, { color: Colors.ui.textSecondary }]}
            >
              No equipment at this location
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
  emptyListContainer: {
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    paddingTop: 40,
  },
  emptyText: {
    fontSize: 16,
  },
  loadingFooter: {
    paddingVertical: 20,
    alignItems: "center",
  },
});
