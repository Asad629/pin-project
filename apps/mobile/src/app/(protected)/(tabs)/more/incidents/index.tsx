import { Stack } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  IncidentFiltersBottomSheet,
  IncidentsHeader,
  IncidentsListView,
  IncidentsMapView,
} from "src/features/incidents";
import { useIncidentFilters, useIncidentList } from "src/hooks/incidents";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import SegmentedTabBar from "src/shared/components/ui/SegmentedTabBar";
import {
  useIncidentFiltersActions,
  useIncidentViewMode,
} from "src/stores/incidentFiltersStore";

function IncidentsScreen() {
  const insets = useSafeAreaInsets();
  const Colors = useThemeColors();
  const viewMode = useIncidentViewMode();
  const { setViewMode } = useIncidentFiltersActions();

  const [bottomSheetVisible, setBottomSheetVisible] = useState<boolean>(false);

  const filters = useIncidentFilters();
  const { totalCount, isFetching } = useIncidentList(filters);

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Incidents" });
  }, []);

  const toggleBottomSheet = useCallback(() => {
    if (!bottomSheetVisible) {
      mixpanel.track("Incident Filters Opened", { view: viewMode });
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
        page: tab === "list" ? "Incidents List View" : "Incidents Map View",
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
              <IncidentsHeader onFiltersPress={toggleBottomSheet} />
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
          {viewMode === "list" ? <IncidentsListView /> : <IncidentsMapView />}
        </View>
      </View>

      <IncidentFiltersBottomSheet
        isVisible={bottomSheetVisible}
        onDismiss={handleBottomSheetDismiss}
        incidentCount={totalCount}
        isLoading={isFetching}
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

export default IncidentsScreen;
