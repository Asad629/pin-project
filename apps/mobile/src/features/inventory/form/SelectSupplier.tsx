import type { Supplier } from "@pin/contracts/entities";
import { useNavigation, useRouter } from "expo-router";
import React, { useEffect, useLayoutEffect, useState } from "react";
import { Platform } from "react-native";
import { HeaderWithSearch } from "shared/components";
import { ItemSelector } from "src/features/equipment/components";
import { usePaginatedSuppliers } from "src/hooks/inventory";
import { mixpanel } from "src/mixpanel";
import { useInventoryFormStore } from "stores";

export default function SelectSupplier() {
  const navigation = useNavigation();
  const router = useRouter();

  const selectedSupplier = useInventoryFormStore(
    (state) => state.state.selectedSupplier,
  );
  const { setSelectedSupplier } = useInventoryFormStore(
    (state) => state.actions,
  );

  const [searchQuery, setSearchQuery] = useState("");
  const {
    data: suppliers,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = usePaginatedSuppliers(searchQuery);

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Select Supplier" });
  }, []);

  useLayoutEffect(() => {
    if (Platform.OS === "ios") {
      navigation.setOptions({
        headerTitle: "Select Supplier",
        headerSearchBarOptions: {
          placeholder: "Search suppliers",
          onChangeText: (event) => setSearchQuery(event.nativeEvent.text),
          onCancelButtonPress: () => {
            setSearchQuery("");
          },
          hideNavigationBar: false,
          hideWhenScrolling: false,
        },
      });
    } else {
      navigation.setOptions({
        headerLeft: () => (
          <HeaderWithSearch
            title="Select Supplier"
            searchPlaceholder="Search suppliers"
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

  const handleSelectSupplier = (supplier: Supplier) => {
    mixpanel.track("Supplier Selected", {
      supplierId: supplier.id,
      supplierName: supplier.name,
    });

    setSelectedSupplier(supplier);
    router.back();
  };

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  return (
    <ItemSelector
      data={suppliers}
      isLoading={isLoading}
      currentItemId={selectedSupplier?.id}
      onSelectItem={handleSelectSupplier}
      searchQuery={searchQuery}
      showIcons={true}
      onEndReached={handleLoadMore}
      isFetchingNextPage={isFetchingNextPage}
    />
  );
}
