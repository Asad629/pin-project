import { Stack } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import InventoryHeader from "src/features/inventory/InventoryHeader";
import InventoryFiltersBottomSheet from "src/features/inventory/components/InventoryFiltersBottomSheet";
import { InventoryList } from "src/features/inventory/tabs";
import InventoryMapView from "src/features/inventory/tabs/InventoryMapView";
import { useInventoryMap } from "src/hooks";
import useInventoryFilters from "src/hooks/inventory/useInventoryFilters";
import useInventoryList from "src/hooks/inventory/useInventoryList";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import SegmentedTabBar from "src/shared/components/ui/SegmentedTabBar";
import { useSelectedLevel, useUserDepartments } from "src/stores";
import {
  useActiveDepartmentsFilter,
  useInventoryFiltersActions,
  useViewMode,
} from "src/stores/inventoryFiltersStore";

export default function InventoryScreen() {
  const insets = useSafeAreaInsets();
  const Colors = useThemeColors();
  const [isFiltersVisible, setIsFiltersVisible] = useState(false);
  const viewMode = useViewMode();
  const { setViewMode, setDepartmentsFilter, setInventoryCount } =
    useInventoryFiltersActions();
  const activeDepartmentsFilter = useActiveDepartmentsFilter();
  const userDepartments = useUserDepartments();
  const selectedLevel = useSelectedLevel();

  const { filters } = useInventoryFilters();

  const inventoryFilters = useMemo(
    () => ({
      ...filters,
      levelId: selectedLevel?.id,
    }),
    [filters, selectedLevel?.id],
  );

  const {
    inventory: listInventory,
    totalCount,
    isLoading: isListLoading,
    isFetching: isListFetching,
    refetch: refetchList,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInventoryList(filters);

  const {
    inventory: mapInventory,
    isLoading: isMapLoading,
    isFetching: isMapFetching,
  } = useInventoryMap(inventoryFilters);

  useEffect(() => {
    if (activeDepartmentsFilter.length === 0 && userDepartments.length > 0) {
      setDepartmentsFilter(userDepartments);
    }
  }, [userDepartments, activeDepartmentsFilter.length, setDepartmentsFilter]);

  useEffect(() => {
    setInventoryCount(totalCount);
  }, [totalCount, setInventoryCount]);

  const handleFiltersPress = () => {
    setIsFiltersVisible(true);
  };

  const handleFiltersDismiss = () => {
    setIsFiltersVisible(false);
  };

  const handleTabChange = useCallback(
    (value: string) => {
      const newViewMode = value as "inventory" | "map";
      setViewMode(newViewMode);
      mixpanel.track("Page Viewed", {
        page:
          newViewMode === "inventory"
            ? "Inventory List View"
            : "Inventory Map View",
      });
    },
    [setViewMode],
  );

  const tabOptions = [
    { label: "List", value: "inventory" },
    { label: "Map", value: "map" },
  ];

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          headerShadowVisible: false,
          header: () => (
            <View
              style={{
                backgroundColor: Colors.ui.background,
                paddingTop: insets.top,
              }}
            >
              <InventoryHeader onFiltersPress={handleFiltersPress} />
            </View>
          ),
        }}
      />
      <View
        style={[styles.container, { backgroundColor: Colors.ui.background }]}
      >
        <SegmentedTabBar
          options={tabOptions}
          value={viewMode}
          onValueChange={handleTabChange}
        />

        <View style={styles.content}>
          {viewMode === "inventory" ? (
            <InventoryList
              inventory={listInventory}
              isLoading={isListLoading}
              refetch={refetchList}
              fetchNextPage={fetchNextPage}
              hasNextPage={hasNextPage}
              isFetchingNextPage={isFetchingNextPage}
            />
          ) : (
            <InventoryMapView
              inventory={mapInventory}
              isLoading={isMapLoading}
              isFetching={isMapFetching}
            />
          )}
        </View>
      </View>

      <InventoryFiltersBottomSheet
        isVisible={isFiltersVisible}
        onDismiss={handleFiltersDismiss}
        isLoadingCount={isListFetching}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});
