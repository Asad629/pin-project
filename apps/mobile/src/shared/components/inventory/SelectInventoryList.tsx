import { Feather } from "@expo/vector-icons";
import type { Inventory, NearbyInventory } from "@pin/contracts/entities";
import React, { useMemo } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import type { ColorPalette } from "shared/colors";
import Spinner from "shared/components/ui/Spinner";
import InventoryCard from "src/features/inventory/components/InventoryCard";
import { useThemeColors } from "src/hooks/useThemeColors";

interface SelectInventoryListProps {
  searchResults: Array<Inventory | NearbyInventory>;
  hasQuery: boolean;
  searchQuery: string;
  isLoading: boolean;
  selectedInventoryIds: string[];
  onSelectInventory: (inventory: Inventory) => void;
  selectedBadgeText?: string;
  loading?: boolean;
  showClosest?: boolean;
  closestHeaderTitle?: string;
  closestHeaderSubtitle?: string;
}

const SelectInventoryList = ({
  searchResults,
  hasQuery,
  searchQuery,
  isLoading,
  selectedInventoryIds,
  onSelectInventory,
  selectedBadgeText = "Selected",
  showClosest = false,
  closestHeaderTitle = "Nearby Inventory",
  closestHeaderSubtitle = "Closest inventory to pin location",
}: SelectInventoryListProps) => {
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);

  const formatDistance = (distanceKm?: number | null): string => {
    if (distanceKm == null) return "";

    if (distanceKm < 1.609) {
      const feet = Math.round(distanceKm * 1000 * 3.28084);
      return `${feet}ft away`;
    }

    const miles = distanceKm * 0.621371;
    return `${miles.toFixed(1)}mi away`;
  };

  const renderSearchItem = ({
    item,
  }: {
    item: Inventory | NearbyInventory;
  }) => {
    const isAlreadySelected = selectedInventoryIds.includes(item.id);
    const distanceKm = "distance" in item ? item.distance : undefined;

    return (
      <View style={[isAlreadySelected && styles.disabledCard]}>
        <InventoryCard
          item={item}
          onPress={() => !isAlreadySelected && onSelectInventory(item)}
          subtitle={
            distanceKm !== undefined ? formatDistance(distanceKm) : undefined
          }
        />
        {isAlreadySelected && (
          <View style={styles.selectedOverlay}>
            <View style={dynamicStyles.selectedBadge}>
              <Feather name="check" size={16} color={colors.green.medium} />
              <Text style={dynamicStyles.selectedText}>
                {selectedBadgeText}
              </Text>
            </View>
          </View>
        )}
      </View>
    );
  };

  return (
    <FlatList
      contentInsetAdjustmentBehavior="automatic"
      data={hasQuery || showClosest ? searchResults : []}
      keyExtractor={(item) => item.id}
      renderItem={renderSearchItem}
      contentContainerStyle={[styles.listContent, { flexGrow: 1 }]}
      ListHeaderComponent={
        showClosest && searchResults.length > 0 ? (
          <View style={styles.headerContainer}>
            <Text style={dynamicStyles.headerTitle}>{closestHeaderTitle}</Text>
            <Text style={dynamicStyles.headerSubtitle}>
              {closestHeaderSubtitle}
            </Text>
          </View>
        ) : null
      }
      ListEmptyComponent={
        !isLoading ? (
          <View style={styles.emptyContainer}>
            {hasQuery ? (
              <>
                <Feather name="search" size={48} color={colors.gray.medium} />
                <Text style={dynamicStyles.emptyTitle}>No inventory found</Text>
                <Text style={dynamicStyles.emptySubtitle}>
                  No results for "{searchQuery}"
                </Text>
              </>
            ) : showClosest ? (
              <>
                <Feather name="map-pin" size={48} color={colors.gray.medium} />
                <Text style={dynamicStyles.emptyTitle}>
                  No nearby inventory
                </Text>
                <Text style={dynamicStyles.emptySubtitle}>
                  Use the search bar to find inventory
                </Text>
              </>
            ) : (
              <>
                <Feather name="tool" size={48} color={colors.gray.medium} />
                <Text style={dynamicStyles.emptyTitle}>Search Inventory</Text>
                <Text style={dynamicStyles.emptySubtitle}>
                  Search by name, location, category, supplier or internal ID
                </Text>
              </>
            )}
          </View>
        ) : (
          <View style={styles.loadingContainer}>
            <Spinner />
          </View>
        )
      }
    />
  );
};

export default SelectInventoryList;

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    headerTitle: {
      fontSize: 20,
      fontWeight: "600",
      marginBottom: 4,
      color: colors.gray.darkest,
    },
    headerSubtitle: {
      fontSize: 14,
      color: colors.gray.medium,
    },
    selectedBadge: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.orange.medium + "10",
      borderWidth: 1,
      borderColor: colors.orange.medium,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 8,
      gap: 4,
    },
    selectedText: {
      fontSize: 12,
      fontWeight: "500",
      color: colors.orange.medium,
    },
    emptyTitle: {
      fontSize: 18,
      fontWeight: "600",
      color: colors.gray.darkest,
      marginTop: 16,
      marginBottom: 8,
    },
    emptySubtitle: {
      fontSize: 14,
      color: colors.gray.medium,
      textAlign: "center",
      paddingHorizontal: 32,
    },
  });

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  headerContainer: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 8,
  },
  disabledCard: {
    position: "relative",
  },
  selectedOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(255,255,255,0.8)",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
  },
  emptyContainer: {
    paddingTop: 100,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(255,255,255,0.8)",
    justifyContent: "center",
    alignItems: "center",
  },
});
