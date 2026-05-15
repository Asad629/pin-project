import type { Equipment } from "@pin/contracts/entities";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import React, { useEffect, useLayoutEffect } from "react";
import { Platform } from "react-native";
import {
  ConfirmationAlert,
  HeaderWithSearch,
  SelectEquipmentList,
} from "shared/components";
import { toast } from "sonner-native";
import { useEquipmentSearch, useNearbyEquipment } from "src/hooks/equipment";
import { useIncidentDetails } from "src/hooks/incidents";
import { mixpanel } from "src/mixpanel";

export default function SelectIncidentEquipmentScreen() {
  const navigation = useNavigation();
  const router = useRouter();
  const { id: incidentId } = useLocalSearchParams<{ id: string }>();
  const { incident, updateIncident, isUpdatingIncident } =
    useIncidentDetails(incidentId);
  const {
    searchQuery,
    setSearchQuery,
    searchResults,
    isLoading: isSearching,
    hasQuery,
  } = useEquipmentSearch();

  const [incLat, incLon] = incident?.coordinates?.split(",").map(Number) || [];

  const { data: nearbyEquipment, isLoading: isLoadingNearby } =
    useNearbyEquipment({
      lat: incLat,
      lon: incLon,
      limit: 10,
    });

  const currentEquipmentId = incident?.equipment?.id || null;

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Select Equipment for Incident" });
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
        headerStyle: {
          height: 100,
        },
      });
    }
  }, [navigation, setSearchQuery, searchQuery]);

  const handleSelectEquipment = async (equipment: Equipment) => {
    const hasEquipmentLocation = equipment.locationId && equipment.location;

    const performLink = async () => {
      try {
        const updateData: Record<string, unknown> = {
          equipmentId: equipment.id,
        };

        if (hasEquipmentLocation && equipment.location) {
          updateData.coordinates = equipment.coordinates || null;
          updateData.levelId = equipment.levelId || null;
          updateData.mappedinLocationId = equipment.location.mappedinLocationId;
        }

        await updateIncident({
          incidentId,
          data: updateData,
        });

        mixpanel.track("Equipment Linked to Incident", {
          equipmentId: equipment.id,
          equipmentName: equipment.name,
          incidentId,
        });

        toast.success(
          `${equipment.name} linked${hasEquipmentLocation ? " and location updated" : ""}`,
        );

        router.back();
      } catch {
        toast.error("Failed to link equipment");
      }
    };

    if (hasEquipmentLocation) {
      ConfirmationAlert.show({
        title: "Link Equipment",
        message:
          "Linking this equipment will update the incident's location to match the equipment's location. Continue?",
        confirmText: "Link Equipment",
        onConfirm: performLink,
        onCancel: () => {},
        destructive: false,
      });
    } else {
      await performLink();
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
      selectedBadgeText="Selected"
      loading={isUpdatingIncident}
      showClosest={!hasQuery}
    />
  );
}
