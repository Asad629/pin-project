import type { EquipmentType } from "@pin/contracts/entities";
import { useNavigation, useRouter } from "expo-router";
import React, { useLayoutEffect, useState } from "react";
import { Keyboard, Platform } from "react-native";
import { HeaderWithSearch } from "shared/components";
import { ItemSelector } from "src/features/equipment/components";
import { usePaginatedEquipmentTypes } from "src/hooks/equipment";
import { mixpanel } from "src/mixpanel";
import { useEquipmentFormActions, useSelectedEquipmentType } from "src/stores";

export default function SelectEquipmentTypeScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const selectedEquipmentType = useSelectedEquipmentType();
  const { setSelectedEquipmentType } = useEquipmentFormActions();
  const [searchQuery, setSearchQuery] = useState("");
  const {
    data: equipmentTypes,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = usePaginatedEquipmentTypes(searchQuery);

  React.useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Select Equipment Type" });
  }, []);

  useLayoutEffect(() => {
    if (Platform.OS === "ios") {
      navigation.setOptions({
        title: "Select Equipment Type",
        headerSearchBarOptions: {
          placeholder: "Search equipment types",
          onChangeText: (event) => setSearchQuery(event.nativeEvent.text),
          onCancelButtonPress: () => setSearchQuery(""),
          hideNavigationBar: false,
          hideWhenScrolling: false,
        },
      });
    } else {
      navigation.setOptions({
        headerLeft: () => (
          <HeaderWithSearch
            title="Select Equipment Type"
            searchPlaceholder="Search equipment types"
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
  }, [navigation, searchQuery]);

  const handleSelectType = (equipmentType: EquipmentType) => {
    mixpanel.track("Equipment Type Selected", {
      equipmentTypeId: equipmentType.id,
      equipmentTypeName: equipmentType.name,
    });
    setSelectedEquipmentType(equipmentType);
    Keyboard.dismiss();
    router.back();
  };

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  return (
    <ItemSelector
      data={equipmentTypes}
      isLoading={isLoading}
      currentItemId={selectedEquipmentType?.id}
      onSelectItem={handleSelectType}
      searchQuery={searchQuery}
      showIcons={true}
      onEndReached={handleLoadMore}
      isFetchingNextPage={isFetchingNextPage}
    />
  );
}
