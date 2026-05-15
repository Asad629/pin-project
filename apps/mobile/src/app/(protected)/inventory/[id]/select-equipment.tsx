import type { Equipment } from "@pin/contracts/entities";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import React, { useEffect, useLayoutEffect } from "react";
import { Platform } from "react-native";
import { HeaderWithSearch, SelectEquipmentList } from "shared/components";
import { toast } from "sonner-native";
import { useEquipmentSearch, useNearbyEquipment } from "src/hooks/equipment";
import { useInventoryDetails } from "src/hooks/inventory";
import { mixpanel } from "src/mixpanel";

export default function SelectEquipmentScreen() {
  const navigation = useNavigation();
  const router = useRouter();
  const { id: inventoryId } = useLocalSearchParams<{ id: string }>();
  const { inventory, updateInventory, isUpdating } =
    useInventoryDetails(inventoryId);
  const {
    searchQuery,
    setSearchQuery,
    searchResults,
    isLoading: isSearching,
    hasQuery,
  } = useEquipmentSearch();

  const [inventoryLat, inventoryLon] =
    inventory?.coordinates?.split(",").map(Number) || [];

  const { data: nearbyEquipment, isLoading: isLoadingNearby } =
    useNearbyEquipment({
      lat: inventoryLat,
      lon: inventoryLon,
      limit: 10,
    });

  const currentEquipmentId = inventory?.equipment?.id || null;

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Select Equipment for Inventory" });
  }, []);

  useLayoutEffect(() => {
    if (Platform.OS === "ios") {
      navigation.setOptions({
        headerTitle: "Link Equipment",
        headerSearchBarOptions: {
          placeholder: "Search equipment...",
          onChangeText: (event: any) => setSearchQuery(event.nativeEvent.text),
          onCancelButtonPress: () => setSearchQuery(""),
          hideNavigationBar: false,
        },
      });
    } else {
      navigation.setOptions({
        headerLeft: () => (
          <HeaderWithSearch
            title="Link Equipment"
            searchPlaceholder="Search equipment..."
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
        ),
        headerTitle: () => null,
        headerStyle: { height: 100 },
      });
    }
  }, [navigation, setSearchQuery, searchQuery]);

  const handleSelectEquipment = async (equipment: Equipment) => {
    try {
      await updateInventory({ equipmentId: equipment.id } as any);

      mixpanel.track("Equipment Linked to Inventory", {
        equipmentId: equipment.id,
        equipmentName: equipment.name,
        inventoryId,
      });

      toast.success(`${equipment.name} linked`);

      router.back();
    } catch (error) {
      console.error("Error linking equipment:", error);
      toast.error("Failed to link equipment");
    }
  };

  return (
    <SelectEquipmentList
      searchResults={hasQuery ? searchResults : nearbyEquipment}
      hasQuery={hasQuery}
      searchQuery={searchQuery}
      isLoading={hasQuery ? isSearching : isLoadingNearby}
      selectedEquipmentIds={currentEquipmentId ? [currentEquipmentId] : []}
      onSelectEquipment={handleSelectEquipment}
      selectedBadgeText="Linked"
      loading={isUpdating}
      showClosest={!hasQuery}
      closestHeaderSubtitle="Closest equipment to inventory location"
    />
  );
}
