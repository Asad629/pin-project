import type { Inventory } from "@pin/contracts/entities";
import { useNavigation, useRouter } from "expo-router";
import React, { useEffect, useLayoutEffect } from "react";
import { Platform } from "react-native";
import { HeaderWithSearch } from "shared/components";
import { SelectInventoryList } from "shared/components/inventory";
import { useInventorySearch, useNearbyInventory } from "src/hooks/inventory";
import useLocation from "src/hooks/shared/useLocation";
import { mixpanel } from "src/mixpanel";
import { useInventoryId, useNewPinActions } from "src/stores";

export default function SelectInventoryScreen() {
  const navigation = useNavigation();
  const router = useRouter();
  const { setInventoryId } = useNewPinActions();
  const currentInventoryId = useInventoryId();

  const {
    searchQuery,
    setSearchQuery,
    searchResults,
    isLoading: isSearching,
    hasQuery,
  } = useInventorySearch();

  const { location } = useLocation();

  const { data: nearbyInventory, isLoading: isLoadingNearby } =
    useNearbyInventory({
      lat: location?.coords?.latitude,
      lon: location?.coords?.longitude,
      limit: 10,
      filterByVenueBounds: true,
    });

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Select Inventory for Pin" });
  }, []);

  useLayoutEffect(() => {
    if (Platform.OS === "ios") {
      navigation.setOptions({
        headerSearchBarOptions: {
          placeholder: "Search inventory...",
          onChangeText: (event: any) => setSearchQuery(event.nativeEvent.text),
          onCancelButtonPress: () => {
            setSearchQuery("");
          },
          hideNavigationBar: false,
        },
      });
    } else {
      navigation.setOptions({
        headerLeft: () => (
          <HeaderWithSearch
            title="Select Inventory"
            searchPlaceholder="Search inventory..."
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
        ),
        headerTitle: () => null,
        headerStyle: {
          height: 100,
        },
      });
    }
  }, [navigation, setSearchQuery, searchQuery]);

  const handleSelectInventory = (inventory: Inventory) => {
    mixpanel.track("Inventory Selected for Pin", {
      inventoryId: inventory.id,
      inventoryName: inventory.name,
    });

    setInventoryId(inventory.id);
    router.back();
  };

  return (
    <SelectInventoryList
      searchResults={hasQuery ? searchResults : nearbyInventory}
      hasQuery={hasQuery}
      searchQuery={searchQuery}
      isLoading={hasQuery ? isSearching : isLoadingNearby}
      selectedInventoryIds={currentInventoryId ? [currentInventoryId] : []}
      onSelectInventory={handleSelectInventory}
      selectedBadgeText="Selected"
      showClosest={!hasQuery}
      closestHeaderTitle="Inventory Near Me"
      closestHeaderSubtitle="Closest inventory to your location"
    />
  );
}
