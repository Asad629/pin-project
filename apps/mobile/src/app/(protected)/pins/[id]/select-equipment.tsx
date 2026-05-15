import type { Equipment } from "@pin/contracts/entities";
import type { EquipmentCondition } from "@pin/contracts/equipment";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { LinkEquipmentConditionModal } from "features/pin-details";
import React, { useEffect, useLayoutEffect, useState } from "react";
import { Platform } from "react-native";
import { HeaderWithSearch, SelectEquipmentList } from "shared/components";
import {
  RecurringScopeModal,
  UpdateScope,
  formatInstanceDate,
  getEditScopeOptions,
} from "shared/components/modals";
import { toast } from "sonner-native";
import {
  useEquipmentDetails,
  useEquipmentSearch,
  useNearbyEquipment,
} from "src/hooks/equipment";
import { usePinDetails } from "src/hooks/pins";
import { mixpanel } from "src/mixpanel";

export default function SelectEquipmentScreen() {
  const navigation = useNavigation();
  const router = useRouter();
  const { id: pinId } = useLocalSearchParams<{ id: string }>();
  const { pin, updatePin, isUpdatingPin } = usePinDetails(pinId);
  const {
    searchQuery,
    setSearchQuery,
    searchResults,
    isLoading: isSearching,
    hasQuery,
  } = useEquipmentSearch();

  const [pinLat, pinLon] = pin?.coordinates?.split(",").map(Number) || [];

  const { data: nearbyEquipment, isLoading: isLoadingNearby } =
    useNearbyEquipment({
      lat: pinLat,
      lon: pinLon,
      limit: 10,
    });

  const [showRecurringModal, setShowRecurringModal] = useState(false);
  const [showConditionModal, setShowConditionModal] = useState(false);
  const [pendingEquipment, setPendingEquipment] = useState<Equipment | null>(
    null,
  );
  const [pendingCondition, setPendingCondition] =
    useState<EquipmentCondition | null>(null);
  const [isLinking, setIsLinking] = useState(false);

  const { updateCondition } = useEquipmentDetails(pendingEquipment?.id);

  const currentEquipmentId = pin?.equipment?.id || null;

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Select Equipment for Pin Details" });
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

  const isChildRecurringPin = !!pin?.recurrenceId;

  const performEquipmentLink = async (
    equipment: Equipment,
    newCondition: EquipmentCondition | null,
    scope?: UpdateScope,
  ) => {
    const hasEquipmentLocation = equipment.locationId && equipment.location;

    setIsLinking(true);
    try {
      if (newCondition) {
        await updateCondition({ condition: newCondition });
      }

      const updateData: any = {
        equipmentId: equipment.id,
      };

      if (hasEquipmentLocation && equipment.location) {
        updateData.coordinates = equipment.coordinates || null;
        updateData.levelId = equipment.levelId || null;
        updateData.mappedinLocationId = equipment.location.mappedinLocationId;
      }

      if (scope) {
        updateData.updateScope = scope;
      }

      await updatePin({
        pinId: pinId,
        updateObject: updateData,
      });

      mixpanel.track("Equipment Linked to Pin", {
        equipmentId: equipment.id,
        equipmentName: equipment.name,
        pinId: pinId,
        conditionChanged: !!newCondition,
        ...(newCondition && { newCondition }),
        ...(scope && { scope }),
      });

      toast.success(
        `${equipment.name} linked${hasEquipmentLocation ? " and location updated" : ""}${newCondition ? " (condition updated)" : ""}`,
      );

      setShowConditionModal(false);
      setShowRecurringModal(false);
      requestAnimationFrame(() => router.back());
    } catch (error) {
      setIsLinking(false);
      console.error("Error linking equipment:", error);
      toast.error("Failed to link equipment");
    }
  };

  const handleConditionConfirm = async (
    newCondition: EquipmentCondition | null,
  ) => {
    if (!pendingEquipment) return;

    setPendingCondition(newCondition);

    if (isChildRecurringPin) {
      setShowConditionModal(false);
      setShowRecurringModal(true);
    } else {
      await performEquipmentLink(pendingEquipment, newCondition);
      setPendingEquipment(null);
      setPendingCondition(null);
    }
  };

  const handleConditionDismiss = () => {
    setShowConditionModal(false);
    setPendingEquipment(null);
  };

  const handleSelectEquipment = (equipment: Equipment) => {
    setPendingEquipment(equipment);
    setShowConditionModal(true);
  };

  const handleRecurringModalConfirm = async (scope: UpdateScope) => {
    if (pendingEquipment) {
      await performEquipmentLink(pendingEquipment, pendingCondition, scope);
      setPendingEquipment(null);
      setPendingCondition(null);
    }
  };

  const handleRecurringModalCancel = () => {
    setShowRecurringModal(false);
    setPendingEquipment(null);
    setPendingCondition(null);
  };

  return (
    <>
      <SelectEquipmentList
        searchResults={hasQuery ? searchResults : nearbyEquipment}
        hasQuery={hasQuery}
        searchQuery={searchQuery}
        isLoading={hasQuery ? isSearching : isLoadingNearby}
        selectedEquipmentIds={currentEquipmentId ? [currentEquipmentId] : []}
        onSelectEquipment={handleSelectEquipment}
        selectedBadgeText="Selected"
        loading={isUpdatingPin || isLinking}
        showClosest={!hasQuery}
      />

      <LinkEquipmentConditionModal
        isVisible={showConditionModal}
        onDismiss={handleConditionDismiss}
        onConfirm={handleConditionConfirm}
        equipment={pendingEquipment}
        isLoading={isLinking}
      />

      {isChildRecurringPin && pin?.dueDateTime && (
        <RecurringScopeModal
          visible={showRecurringModal}
          onCancel={handleRecurringModalCancel}
          onConfirm={handleRecurringModalConfirm}
          title="Edit Recurring Pin"
          subtitle="Choose which instances to edit"
          contextTitle="Editing linked equipment"
          contextDescription="The selected equipment (and location sync, if available) will be applied to the chosen scope."
          options={getEditScopeOptions(formatInstanceDate(pin.dueDateTime))}
          infoText="Past instances will not be affected by your changes"
          confirmButtonText="Update"
        />
      )}
    </>
  );
}
