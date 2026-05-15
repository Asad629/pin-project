import type { InventoryCategory } from "@pin/contracts/entities";
import { useNavigation, useRouter } from "expo-router";
import React, { useEffect, useLayoutEffect, useState } from "react";
import { Platform } from "react-native";
import { HeaderWithSearch } from "shared/components";
import { ItemSelector } from "src/features/equipment/components";
import { usePaginatedInventoryCategories } from "src/hooks/inventory";
import { mixpanel } from "src/mixpanel";
import { useInventoryFormStore } from "stores";

export default function SelectCategory() {
  const navigation = useNavigation();
  const router = useRouter();

  const selectedCategory = useInventoryFormStore(
    (state) => state.state.selectedCategory,
  );
  const { setSelectedCategory } = useInventoryFormStore(
    (state) => state.actions,
  );

  const [searchQuery, setSearchQuery] = useState("");
  const {
    data: categories,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = usePaginatedInventoryCategories(searchQuery);

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Select Inventory Category" });
  }, []);

  useLayoutEffect(() => {
    if (Platform.OS === "ios") {
      navigation.setOptions({
        headerTitle: "Select Category",
        headerSearchBarOptions: {
          placeholder: "Search categories",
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
            title="Select Category"
            searchPlaceholder="Search categories"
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

  const handleSelectCategory = (category: InventoryCategory) => {
    mixpanel.track("Inventory Category Selected", {
      categoryId: category.id,
      categoryName: category.name,
    });

    setSelectedCategory(category);
    router.back();
  };

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  return (
    <ItemSelector
      data={categories}
      isLoading={isLoading}
      currentItemId={selectedCategory?.id}
      onSelectItem={handleSelectCategory}
      searchQuery={searchQuery}
      showIcons={true}
      onEndReached={handleLoadMore}
      isFetchingNextPage={isFetchingNextPage}
    />
  );
}
