import type { Manufacturer } from "@pin/contracts/entities";
import { useNavigation, useRouter } from "expo-router";
import React, { useLayoutEffect, useState } from "react";
import { Platform } from "react-native";
import { HeaderWithSearch } from "shared/components";
import { ItemSelector } from "src/features/equipment/components";
import { usePaginatedManufacturers } from "src/hooks/equipment";
import { mixpanel } from "src/mixpanel";
import { useEquipmentFormActions, useSelectedManufacturer } from "src/stores";

export default function SelectManufacturerScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const selectedManufacturer = useSelectedManufacturer();
  const { setSelectedManufacturer } = useEquipmentFormActions();
  const [searchQuery, setSearchQuery] = useState("");
  const {
    data: manufacturers,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = usePaginatedManufacturers(searchQuery);

  React.useEffect(() => {
    mixpanel.track("Page Viewed", {
      page: "Edit Equipment - Select Manufacturer",
    });
  }, []);

  useLayoutEffect(() => {
    if (Platform.OS === "ios") {
      navigation.setOptions({
        title: "Select Manufacturer",
        headerSearchBarOptions: {
          placeholder: "Search manufacturers",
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
            title="Select Manufacturer"
            searchPlaceholder="Search manufacturers"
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

  const handleSelectManufacturer = (manufacturer: Manufacturer) => {
    mixpanel.track("Equipment Edit - Manufacturer Selected", {
      manufacturerId: manufacturer.id,
      manufacturerName: manufacturer.name,
    });
    setSelectedManufacturer(manufacturer);
    router.back();
  };

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  return (
    <ItemSelector
      data={manufacturers}
      isLoading={isLoading}
      currentItemId={selectedManufacturer?.id}
      onSelectItem={handleSelectManufacturer}
      searchQuery={searchQuery}
      showIcons={true}
      onEndReached={handleLoadMore}
      isFetchingNextPage={isFetchingNextPage}
    />
  );
}
