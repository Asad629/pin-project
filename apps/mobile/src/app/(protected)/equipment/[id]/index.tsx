import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Platform,
  Share,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HeaderLeft, MenuButton } from "shared/components";
import { NotesList } from "shared/components/notes";
import { createShareLink } from "shared/utils";
import { toast } from "sonner-native";
import { EquipmentDetailsMenu } from "src/features/equipment/components";
import {
  Info,
  RelatedInventory,
  RelatedPins,
} from "src/features/equipment/details/tabs";
import { useEquipmentDetails } from "src/hooks/equipment";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import AddPinButton from "src/shared/components/ui/AddPinButton";
import SegmentedTabBar from "src/shared/components/ui/SegmentedTabBar";
import { useHasPermission } from "src/stores";

type TabValue = "Info" | "Notes" | "Parts" | "Pins";

function InfoTab({ equipmentId }: { equipmentId: string }) {
  return <Info equipmentId={equipmentId} />;
}

function RelatedPinsTab({ equipmentId }: { equipmentId: string }) {
  return <RelatedPins equipmentId={equipmentId} />;
}

function NotesTab({ equipmentId }: { equipmentId: string }) {
  return <NotesList entityType="equipment" entityId={equipmentId} />;
}

function PartsTab({ equipmentId }: { equipmentId: string }) {
  return <RelatedInventory equipmentId={equipmentId} />;
}

export default function EquipmentDetailsScreen() {
  const Colors = useThemeColors();
  const { id: equipmentId } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<TabValue>("Info");
  const canWritePins = useHasPermission("pins.write");

  const { equipment, isLoading, deleteEquipment } =
    useEquipmentDetails(equipmentId);

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Equipment Details" });
  }, []);

  const handleMenuOption = async (action: string) => {
    switch (action) {
      case "edit-location":
        mixpanel.track("Equipment Details Menu Action", {
          action: "edit-location",
          equipmentId,
        });
        router.push(`/equipment/${equipmentId}/select-location`);
        break;
      case "edit-details":
        mixpanel.track("Equipment Details Menu Action", {
          action: "edit-details",
          equipmentId,
        });
        router.push(`/equipment/${equipmentId}/edit-details`);
        break;
      case "view-logs":
        mixpanel.track("Equipment Details Menu Action", {
          action: "view-logs",
          equipmentId,
        });
        router.push(`/equipment/${equipmentId}/logs`);
        break;
      case "share":
        await shareEquipment();
        break;
    }
  };

  const handleDeleteEquipment = async () => {
    try {
      await deleteEquipment();

      mixpanel.track("Equipment Deleted", {
        equipmentId,
        equipmentName: equipment?.name,
      });

      router.dismissTo("/more/equipment");
      toast.success("Equipment deleted successfully");
    } catch (error) {
      console.error("Error deleting equipment:", error);
      toast.error("Failed to delete equipment");
    }
  };

  const shareEquipment = async () => {
    try {
      if (!equipment) return;

      mixpanel.track("Equipment Shared", { equipmentId });

      const deepLink = createShareLink(`equipment/${equipmentId}`);
      await Share.share({ message: deepLink });
    } catch (error) {
      console.error("Error sharing equipment:", error);
    }
  };

  const tabOptions = [
    { label: "Info", value: "Info" },
    { label: "Notes", value: "Notes" },
    { label: "Parts", value: "Parts" },
    { label: "Pins", value: "Pins", badgeCount: equipment?.pinsCount },
  ];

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
                    disabled={isLoading || !equipment}
                    onPress={() => {
                      mixpanel.track("Equipment Details New Pin", {
                        equipmentId,
                      });
                      router.push({
                        pathname: "/(protected)/pins/new",
                        params: { equipmentId },
                      });
                    }}
                  />
                )}
                <EquipmentDetailsMenu
                  trigger={
                    <TouchableOpacity
                      disabled={isLoading || !equipment}
                      activeOpacity={0.7}
                    >
                      <MenuButton />
                    </TouchableOpacity>
                  }
                  equipment={equipment}
                  onOptionSelect={handleMenuOption}
                  onDeleteEquipment={handleDeleteEquipment}
                  disabled={isLoading || !equipment}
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
          onValueChange={(value) => setActiveTab(value as TabValue)}
          showBadges={true}
        />

        <View style={styles.content}>
          <View
            style={activeTab === "Info" ? styles.activeTab : styles.inactiveTab}
          >
            <InfoTab equipmentId={equipmentId} />
          </View>
          {activeTab === "Notes" && <NotesTab equipmentId={equipmentId} />}
          {activeTab === "Parts" && <PartsTab equipmentId={equipmentId} />}
          {activeTab === "Pins" && <RelatedPinsTab equipmentId={equipmentId} />}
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
