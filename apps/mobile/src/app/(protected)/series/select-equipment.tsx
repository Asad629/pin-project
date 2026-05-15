import type { Equipment } from "@pin/contracts/entities";
import { useNavigation, useRouter } from "expo-router";
import { useLayoutEffect } from "react";
import { Platform } from "react-native";
import {
  ConfirmationAlert,
  HeaderWithSearch,
  SelectEquipmentList,
} from "shared/components";
import { useEquipmentSearch } from "src/hooks/equipment";
import {
  useCloneSeriesActions,
  useCloneSeriesState,
} from "src/stores/cloneSeriesStore";

const SelectEquipmentScreen = () => {
  const router = useRouter();
  const navigation = useNavigation();
  const state = useCloneSeriesState();
  const actions = useCloneSeriesActions();

  const { searchQuery, setSearchQuery, searchResults, isLoading, hasQuery } =
    useEquipmentSearch();

  useLayoutEffect(() => {
    if (Platform.OS === "ios") {
      navigation.setOptions({
        headerSearchBarOptions: {
          placeholder: "Search equipment...",
          onChangeText: (event: { nativeEvent: { text: string } }) => {
            setSearchQuery(event.nativeEvent.text);
          },
          onCancelButtonPress: () => setSearchQuery(""),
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
        headerStyle: { height: 100 },
      });
    }
  }, [navigation, searchQuery, setSearchQuery]);

  const handleSelectEquipment = (equipment: Equipment) => {
    const hasEquipmentLocation = equipment.locationId && equipment.location;
    const pinHasLocation = !!(
      state.location?.locationName ||
      state.location?.coordinates ||
      state.location?.mappedinLocationId
    );

    const proceedWithSelection = () => {
      actions.setEquipment(equipment);

      if (hasEquipmentLocation && equipment.location) {
        actions.setLocation({
          coordinates: equipment.coordinates || undefined,
          locationName: equipment.location.name || undefined,
          mappedinLocationId:
            equipment.location.mappedinLocationId || undefined,
          levelId: equipment.levelId || undefined,
          levelName: undefined,
        });
      }

      router.back();
    };

    if (pinHasLocation && hasEquipmentLocation) {
      ConfirmationAlert.show({
        title: "Link Equipment",
        message:
          "Linking this equipment will update the pin's location to match the equipment's location. Continue?",
        confirmText: "Link Equipment",
        onConfirm: proceedWithSelection,
        onCancel: () => {},
        destructive: false,
      });
    } else {
      proceedWithSelection();
    }
  };

  return (
    <SelectEquipmentList
      searchResults={searchResults}
      hasQuery={hasQuery}
      searchQuery={searchQuery}
      isLoading={isLoading}
      selectedEquipmentIds={state.equipmentId ? [state.equipmentId] : []}
      onSelectEquipment={handleSelectEquipment}
      selectedBadgeText="Current"
    />
  );
};

export default SelectEquipmentScreen;
