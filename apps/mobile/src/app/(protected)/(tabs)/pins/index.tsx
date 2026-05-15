import { Stack } from "expo-router";
import { useCallback, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  FiltersBottomSheet,
  PinsListView,
  PinsMapView,
} from "src/features/pins";
import PinsHeader from "src/features/pins/PinsHeader";
import { getOwnershipCount } from "src/features/pins/utils";
import { usePinFilters, usePinGroups, usePinList } from "src/hooks/pins";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import SegmentedTabBar from "src/shared/components/ui/SegmentedTabBar";
import { useSelectedLevel } from "src/stores";
import {
  useActiveFilters,
  useActiveOwnershipFilter,
  useFiltersActions,
  useViewMode,
} from "src/stores/filtersStore";

function PinsScreen() {
  const Colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const viewMode = useViewMode();
  const { setViewMode } = useFiltersActions();
  const activeFilters = useActiveFilters();
  const isGroupFilterActive = activeFilters.includes("group");
  const activeOwnershipFilter = useActiveOwnershipFilter();

  const [bottomSheetVisible, setBottomSheetVisible] = useState<boolean>(false);
  const selectedLevel = useSelectedLevel();

  const levelIdForCounts = viewMode === "map" ? selectedLevel?.id : undefined;
  const showGroups =
    viewMode === "list" &&
    activeOwnershipFilter !== "assigned" &&
    activeOwnershipFilter !== "following";
  const filters = usePinFilters({ levelId: levelIdForCounts, showGroups });
  const { ownershipCounts, isFetching } = usePinList(filters);
  const { totalCount: groupsCount, isFetching: isGroupsFetching } =
    usePinGroups({
      enabled: isGroupFilterActive,
    });

  const displayCount = isGroupFilterActive
    ? groupsCount
    : getOwnershipCount(ownershipCounts, activeOwnershipFilter);
  const isLoadingCount = isGroupFilterActive ? isGroupsFetching : isFetching;

  const toggleBottomSheet = useCallback(() => {
    if (!bottomSheetVisible) {
      mixpanel.track("Filters Opened", { view: viewMode });
    }
    setBottomSheetVisible(!bottomSheetVisible);
  }, [bottomSheetVisible, viewMode]);

  const handleBottomSheetDismiss = useCallback(() => {
    setBottomSheetVisible(false);
  }, []);

  const handleTabPress = useCallback(
    (tab: "list" | "map") => {
      setViewMode(tab);
      mixpanel.track("Page Viewed", {
        page: tab === "list" ? "List View" : "Map View",
      });
    },
    [setViewMode],
  );

  const tabOptions = [
    { label: "List", value: "list" },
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
              <PinsHeader
                onFiltersPress={toggleBottomSheet}
                ownershipCounts={ownershipCounts}
              />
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
          onValueChange={handleTabPress}
        />

        <View style={styles.content}>
          {viewMode === "list" ? <PinsListView /> : <PinsMapView />}
        </View>
      </View>

      <FiltersBottomSheet
        isVisible={bottomSheetVisible}
        onDismiss={handleBottomSheetDismiss}
        pinCount={displayCount}
        isLoading={isLoadingCount}
        viewMode={viewMode}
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

export default PinsScreen;
