import type { Equipment } from "@pin/contracts/entities";
import { useNavigation, useRouter } from "expo-router";
import React, { useEffect, useLayoutEffect } from "react";
import { Platform } from "react-native";
import { HeaderWithSearch, SelectEquipmentList } from "shared/components";
import { useEquipmentSearch, useNearbyEquipment } from "src/hooks/equipment";
import useLocation from "src/hooks/shared/useLocation";
import { mixpanel } from "src/mixpanel";
import { useEquipmentId, useNewPinActions } from "src/stores";

interface NewPinEquipmentSelectorProps {
  onEquipmentSelected?: (equipment: Equipment) => void;
  selectedEquipmentId?: string;
}

export default function NewPinEquipmentSelector({
  onEquipmentSelected,
  selectedEquipmentId,
}: NewPinEquipmentSelectorProps = {}) {
  const navigation = useNavigation();
  const router = useRouter();
  const { setEquipmentId } = useNewPinActions();
  const storeEquipmentId = useEquipmentId();
  const currentEquipmentId = selectedEquipmentId ?? storeEquipmentId;

  const {
    searchQuery,
    setSearchQuery,
    searchResults,
    isLoading: isSearching,
    hasQuery,
  } = useEquipmentSearch();

  const { location } = useLocation();

  const { data: nearbyEquipment, isLoading: isLoadingNearby } =
    useNearbyEquipment({
      lat: location?.coords?.latitude,
      lon: location?.coords?.longitude,
      limit: 10,
      filterByVenueBounds: true,
    });

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Select Equipment for Pin" });
  }, []);

  useLayoutEffect(() => {
    if (Platform.OS === "ios") {
      navigation.setOptions({
        headerSearchBarOptions: {
          placeholder: "Search equipment...",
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
            title="Select Equipment"
            searchPlaceholder="Search equipment..."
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

  const handleSelectEquipment = (equipment: Equipment) => {
    if (onEquipmentSelected) {
      onEquipmentSelected(equipment);
    } else {
      mixpanel.track("Equipment Selected for Pin", {
        equipmentId: equipment.id,
        equipmentName: equipment.name,
      });
      setEquipmentId(equipment.id);
    }
    router.back();
  };

  return (
    <SelectEquipmentList
      searchResults={hasQuery ? searchResults : nearbyEquipment}
      hasQuery={hasQuery}
      searchQuery={searchQuery}
      isLoading={hasQuery ? isSearching : isLoadingNearby}
      selectedEquipmentIds={currentEquipmentId ? [currentEquipmentId] : []}
      onSelectEquipment={handleSelectEquipment}
      selectedBadgeText="Selected"
      showClosest={!hasQuery}
      closestHeaderTitle="Equipment Near Me"
      closestHeaderSubtitle="Closest equipment to your location"
    />
  );
}
