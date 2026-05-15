import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  Platform,
  Share,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HeaderLeft, MenuButton, Spinner } from "shared/components";
import { NotesList } from "shared/components/notes";
import { createShareLink } from "shared/utils";
import { LocationDetailsMenu } from "src/features/equipment/components";
import { Equipment, Pins } from "src/features/equipment/location-details/tabs";
import LocationInfo from "src/features/locations/components/LocationInfo";
import useLocationDetails from "src/hooks/locations/useLocationDetails";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import AddPinButton from "src/shared/components/ui/AddPinButton";
import SegmentedTabBar from "src/shared/components/ui/SegmentedTabBar";
import { useHasPermission } from "src/stores";

type TabValue = "location" | "notes" | "pins" | "equipment";

function LocationInfoTab({
  onTabChange,
}: {
  onTabChange: (tab: TabValue) => void;
}) {
  const { id: locationId } = useLocalSearchParams<{ id: string }>();
  return <LocationInfo locationId={locationId} onTabChange={onTabChange} />;
}

function EquipmentTab() {
  const { id: locationId } = useLocalSearchParams<{ id: string }>();
  return <Equipment locationId={locationId} />;
}

function NotesTab() {
  const { id: locationId } = useLocalSearchParams<{ id: string }>();
  return <NotesList entityType="location" entityId={locationId} />;
}

function PinsTab() {
  const { id: locationId } = useLocalSearchParams<{ id: string }>();
  return <Pins locationId={locationId} />;
}

export default function LocationDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const Colors = useThemeColors();
  const canWritePins = useHasPermission("pins.write");
  const { data: location, isLoading } = useLocationDetails(id);
  const [activeTab, setActiveTab] = useState<TabValue>("location");

  const shareLocation = async () => {
    if (!location) return;
    const deepLink = createShareLink(`locations/${id}`);
    await Share.share({ message: deepLink });
  };

  const handleMenuOption = async (action: string) => {
    switch (action) {
      case "share":
        await shareLocation();
        break;
      case "emergency-contacts":
        router.push(`/locations/${id}/emergency-contacts`);
        break;
      case "edit":
        router.push(`/locations/${id}/edit`);
        break;
    }
  };

  const tabOptions = useMemo(
    () => [
      { label: "Location", value: "location" },
      { label: "Notes", value: "notes" },
      {
        label: "Pins",
        value: "pins",
        badgeCount: isLoading ? 0 : (location?.pinsCount ?? 0),
      },
      {
        label: "Equipment",
        value: "equipment",
        badgeCount: isLoading ? 0 : (location?.equipmentCount ?? 0),
      },
    ],
    [isLoading, location?.pinsCount, location?.equipmentCount],
  );

  const handleTabChange = useCallback((value: string) => {
    setActiveTab(value as TabValue);
  }, []);

  if (isLoading) {
    return <Spinner />;
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          headerShadowVisible: false,
          header: () => (
            <View
              style={[
                styles.headerContainer,
                {
                  paddingTop: insets.top,
                  backgroundColor: Colors.ui.background,
                },
              ]}
            >
              <View style={styles.headerLeftContainer}>
                <HeaderLeft />
              </View>
              <View style={styles.headerRightContainer}>
                {canWritePins && (
                  <AddPinButton
                    disabled={isLoading || !location}
                    onPress={() => {
                      mixpanel.track("Location Details New Pin", {
                        locationId: id,
                      });
                      router.push("/(protected)/pins/new");
                    }}
                  />
                )}
                <LocationDetailsMenu
                  trigger={
                    <TouchableOpacity
                      disabled={isLoading || !location}
                      activeOpacity={0.7}
                    >
                      <MenuButton />
                    </TouchableOpacity>
                  }
                  location={location}
                  onOptionSelect={handleMenuOption}
                  disabled={isLoading || !location}
                />
              </View>
            </View>
          ),
        }}
      />
      <View
        style={[styles.container, { backgroundColor: Colors.ui.background }]}
      >
        <SegmentedTabBar
          options={tabOptions}
          value={activeTab}
          onValueChange={handleTabChange}
          showBadges
        />

        <View style={styles.content}>
          <View
            style={
              activeTab === "location" ? styles.activeTab : styles.inactiveTab
            }
          >
            <LocationInfoTab onTabChange={handleTabChange} />
          </View>
          {activeTab === "notes" && <NotesTab />}
          {activeTab === "pins" && <PinsTab />}
          {activeTab === "equipment" && <EquipmentTab />}
        </View>
      </View>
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
  activeTab: {
    flex: 1,
  },
  inactiveTab: {
    ...StyleSheet.absoluteFillObject,
    zIndex: -1,
  },
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 8,
    paddingHorizontal: 16,
  },
  headerLeftContainer: {
    marginLeft: Platform.OS === "ios" && Platform.isPad ? 70 : 0,
  },
  headerRightContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
});
