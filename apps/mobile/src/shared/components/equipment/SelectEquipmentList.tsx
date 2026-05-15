import { Feather } from "@expo/vector-icons";
import type { Equipment, NearbyEquipment } from "@pin/contracts/entities";
import React from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import Spinner from "shared/components/ui/Spinner";
import EquipmentCard from "src/features/equipment/components/EquipmentCard";
import { useThemeColors } from "src/hooks/useThemeColors";

interface SelectEquipmentListProps {
  searchResults: Array<Equipment | NearbyEquipment>;
  hasQuery: boolean;
  searchQuery: string;
  isLoading: boolean;
  selectedEquipmentIds: string[];
  onSelectEquipment: (equipment: Equipment) => void;
  selectedBadgeText?: string;
  loading?: boolean;
  showClosest?: boolean;
  closestHeaderTitle?: string;
  closestHeaderSubtitle?: string;
}

const SelectEquipmentList = ({
  searchResults,
  hasQuery,
  searchQuery,
  isLoading,
  selectedEquipmentIds,
  onSelectEquipment,
  selectedBadgeText = "Selected",
  showClosest = false,
  closestHeaderTitle = "Nearby Equipment",
  closestHeaderSubtitle = "Closest equipment to pin location",
}: SelectEquipmentListProps) => {
  const Colors = useThemeColors();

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
    item: Equipment | NearbyEquipment;
  }) => {
    const isAlreadySelected = selectedEquipmentIds.includes(item.id);
    const distanceKm = "distance" in item ? item.distance : undefined;

    return (
      <View style={[isAlreadySelected && styles.disabledCard]}>
        <EquipmentCard
          equipment={item}
          onPress={() => !isAlreadySelected && onSelectEquipment(item)}
          subtitle={
            distanceKm !== undefined ? formatDistance(distanceKm) : undefined
          }
        />
        {isAlreadySelected && (
          <View
            style={[
              styles.selectedOverlay,
              { backgroundColor: Colors.ui.background + "CC" },
            ]}
          >
            <View
              style={[
                styles.selectedBadge,
                {
                  backgroundColor: Colors.iconBg.orange,
                  borderColor: Colors.orange.medium,
                },
              ]}
            >
              <Feather name="check" size={16} color={Colors.orange.medium} />
              <Text
                style={[styles.selectedText, { color: Colors.orange.medium }]}
              >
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
      style={{ backgroundColor: Colors.ui.background }}
      contentContainerStyle={[styles.listContent, { flexGrow: 1 }]}
      ListHeaderComponent={
        showClosest && searchResults.length > 0 ? (
          <View style={styles.headerContainer}>
            <Text style={[styles.headerTitle, { color: Colors.ui.text }]}>
              {closestHeaderTitle}
            </Text>
            <Text
              style={[styles.headerSubtitle, { color: Colors.ui.textMuted }]}
            >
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
                <Feather name="search" size={48} color={Colors.ui.textMuted} />
                <Text style={[styles.emptyTitle, { color: Colors.ui.text }]}>
                  No equipment found
                </Text>
                <Text
                  style={[styles.emptySubtitle, { color: Colors.ui.textMuted }]}
                >
                  No results for "{searchQuery}"
                </Text>
              </>
            ) : showClosest ? (
              <>
                <Feather name="map-pin" size={48} color={Colors.ui.textMuted} />
                <Text style={[styles.emptyTitle, { color: Colors.ui.text }]}>
                  No nearby equipment
                </Text>
                <Text
                  style={[styles.emptySubtitle, { color: Colors.ui.textMuted }]}
                >
                  Use the search bar to find equipment
                </Text>
              </>
            ) : (
              <>
                <Feather name="tool" size={48} color={Colors.ui.textMuted} />
                <Text style={[styles.emptyTitle, { color: Colors.ui.text }]}>
                  Search Equipment
                </Text>
                <Text
                  style={[styles.emptySubtitle, { color: Colors.ui.textMuted }]}
                >
                  Search by name, location, type, manufacturer or serial number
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

export default SelectEquipmentList;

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
  headerTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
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
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
  },
  selectedBadge: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  selectedText: {
    fontSize: 12,
    fontWeight: "500",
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
    paddingHorizontal: 32,
  },
});
