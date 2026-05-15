import type { Equipment } from "@pin/contracts/entities";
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
  useEquipmentFiltersActions,
  useHasActiveEquipmentFilters,
} from "stores/equipmentFiltersStore";
import EmptyEquipmentList from "../components/EmptyEquipmentList";
import EquipmentCard from "../components/EquipmentCard";

interface EquipmentListProps {
  equipment: Equipment[];
  isLoading: boolean;
  refetch: () => Promise<any>;
  fetchNextPage: () => Promise<any>;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
}

export default function EquipmentList({
  equipment,
  isLoading,
  refetch,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
}: EquipmentListProps) {
  const Colors = useThemeColors();
  const router = useRouter();
  const hasActiveFilters = useHasActiveEquipmentFilters();
  const { clearAllFilters } = useEquipmentFiltersActions();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Equipment List" });
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleEquipmentPress = (equipment: Equipment) => {
    mixpanel.track("Equipment Selected", {
      equipmentId: equipment.id,
      equipmentName: equipment.name,
      equipmentType: equipment.equipmentType.name,
      source: "equipment_list",
    });
    router.push(`/(protected)/equipment/${equipment.id}`);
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
  }, [isFetchingNextPage, Colors]);

  return (
    <View style={[styles.container, { backgroundColor: Colors.ui.background }]}>
      {isLoading && !refreshing && <Spinner overlay />}

      <FlatList<Equipment>
        data={equipment || []}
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
            <EmptyEquipmentList
              hasActiveFilters={hasActiveFilters}
              onClearFilters={clearAllFilters}
            />
          ) : null
        }
        renderItem={({ item }) => (
          <EquipmentCard
            equipment={item}
            onPress={() => handleEquipmentPress(item)}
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
  flatList: {
    flex: 1,
  },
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
