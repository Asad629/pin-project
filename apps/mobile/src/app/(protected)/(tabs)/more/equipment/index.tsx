import { Stack } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import EquipmentHeader from "src/features/equipment/EquipmentHeader";
import EquipmentFiltersBottomSheet from "src/features/equipment/components/EquipmentFiltersBottomSheet";
import { EquipmentList } from "src/features/equipment/tabs";
import EquipmentMapView from "src/features/equipment/tabs/EquipmentMapView";
import useEquipmentFilters from "src/hooks/equipment/useEquipmentFilters";
import useEquipmentList from "src/hooks/equipment/useEquipmentList";
import useEquipmentMap from "src/hooks/equipment/useEquipmentMap";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import SegmentedTabBar from "src/shared/components/ui/SegmentedTabBar";
import { useSelectedLevel, useUserDepartments } from "src/stores";
import {
  useActiveDepartmentsFilter,
  useEquipmentFiltersActions,
  useViewMode,
} from "src/stores/equipmentFiltersStore";

export default function EquipmentScreen() {
  const insets = useSafeAreaInsets();
  const Colors = useThemeColors();
  const [isFiltersVisible, setIsFiltersVisible] = useState(false);
  const viewMode = useViewMode();
  const { setViewMode, setDepartmentsFilter, setEquipmentCount } =
    useEquipmentFiltersActions();
  const activeDepartmentsFilter = useActiveDepartmentsFilter();
  const userDepartments = useUserDepartments();
  const selectedLevel = useSelectedLevel();

  const { filters } = useEquipmentFilters();

  const mapFilters = useMemo(
    () => ({
      ...filters,
      levelId: selectedLevel?.id,
    }),
    [filters, selectedLevel?.id],
  );

  const {
    equipment: listEquipment,
    totalCount,
    isLoading: isListLoading,
    isFetching: isListFetching,
    refetch: refetchList,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useEquipmentList(filters);

  const {
    equipment: mapEquipment,
    isLoading: isMapLoading,
    isFetching: isMapFetching,
  } = useEquipmentMap(mapFilters);

  useEffect(() => {
    if (activeDepartmentsFilter.length === 0 && userDepartments.length > 0) {
      setDepartmentsFilter(userDepartments);
    }
  }, [userDepartments, activeDepartmentsFilter.length, setDepartmentsFilter]);

  useEffect(() => {
    setEquipmentCount(totalCount);
  }, [totalCount, setEquipmentCount]);

  const handleFiltersPress = () => {
    setIsFiltersVisible(true);
  };

  const handleFiltersDismiss = () => {
    setIsFiltersVisible(false);
  };

  const handleTabChange = useCallback(
    (value: string) => {
      const newViewMode = value as "equipment" | "map";
      setViewMode(newViewMode);
      mixpanel.track("Page Viewed", {
        page:
          newViewMode === "equipment"
            ? "Equipment List View"
            : "Equipment Map View",
      });
    },
    [setViewMode],
  );

  const tabOptions = [
    { label: "List", value: "equipment" },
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
              <EquipmentHeader onFiltersPress={handleFiltersPress} />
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
          {viewMode === "equipment" ? (
            <EquipmentList
              equipment={listEquipment}
              isLoading={isListLoading}
              refetch={refetchList}
              fetchNextPage={fetchNextPage}
              hasNextPage={hasNextPage}
              isFetchingNextPage={isFetchingNextPage}
            />
          ) : (
            <EquipmentMapView
              equipment={mapEquipment}
              isLoading={isMapLoading}
              isFetching={isMapFetching}
            />
          )}
        </View>
      </View>

      <EquipmentFiltersBottomSheet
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
