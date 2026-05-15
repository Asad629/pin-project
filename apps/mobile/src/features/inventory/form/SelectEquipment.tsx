import type { Equipment } from "@pin/contracts/entities";
import { useNavigation, useRouter } from "expo-router";
import React, { useEffect, useLayoutEffect } from "react";
import { Platform } from "react-native";
import { HeaderWithSearch, SelectEquipmentList } from "shared/components";
import { useEquipmentSearch } from "src/hooks/equipment";
import { mixpanel } from "src/mixpanel";
import { useInventoryFormStore } from "stores";

export default function SelectEquipment() {
  const navigation = useNavigation();
  const router = useRouter();

  const selectedEquipment = useInventoryFormStore(
    (state) => state.state.selectedEquipment,
  );
  const { setSelectedEquipment } = useInventoryFormStore(
    (state) => state.actions,
  );

  const { searchQuery, setSearchQuery, searchResults, isLoading, hasQuery } =
    useEquipmentSearch();

  useEffect(() => {
    mixpanel.track("Page Viewed", {
      page: "Select Equipment for Inventory Association",
    });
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

  const handleSelectEquipment = (equipment: Equipment) => {
    mixpanel.track("Equipment Linked to Inventory", {
      equipmentId: equipment.id,
      equipmentName: equipment.name,
    });

    setSelectedEquipment(equipment);
    router.back();
  };

  return (
    <SelectEquipmentList
      searchResults={searchResults}
      hasQuery={hasQuery}
      searchQuery={searchQuery}
      isLoading={isLoading}
      selectedEquipmentIds={selectedEquipment ? [selectedEquipment.id] : []}
      onSelectEquipment={handleSelectEquipment}
      selectedBadgeText="Linked"
      showClosest={false}
    />
  );
}
