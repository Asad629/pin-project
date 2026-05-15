import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Platform,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ConfirmationAlert, HeaderLeft, MenuButton } from "shared/components";
import { NotesList } from "shared/components/notes";
import { createShareLink } from "shared/utils";
import { toast } from "sonner-native";
import { InventoryDetailsMenu } from "src/features/inventory/components";
import {
  Info,
  InventoryLogs,
  RelatedPins,
} from "src/features/inventory/details/tabs";
import { useInventoryDetails } from "src/hooks/inventory";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import SegmentedTabBar from "src/shared/components/ui/SegmentedTabBar";

type TabValue = "Info" | "Notes" | "Logs" | "Pins";

function InfoTab({ inventoryId }: { inventoryId: string }) {
  return <Info inventoryId={inventoryId} />;
}

function RelatedPinsTab({ inventoryId }: { inventoryId: string }) {
  return <RelatedPins inventoryId={inventoryId} />;
}

function NotesTab({ inventoryId }: { inventoryId: string }) {
  return <NotesList entityType="inventory" entityId={inventoryId} />;
}

function LogsTab({ inventoryId }: { inventoryId: string }) {
  return <InventoryLogs inventoryId={inventoryId} />;
}

export default function InventoryDetailsScreen() {
  const { id: inventoryId } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const Colors = useThemeColors();
  const [activeTab, setActiveTab] = useState<TabValue>("Info");

  const { inventory, isLoading, updateInventory, deleteInventory } =
    useInventoryDetails(inventoryId);

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Inventory Details" });
  }, []);

  const shareInventory = async () => {
    if (!inventory) return;
    mixpanel.track("Inventory Shared", { inventoryId });
    const deepLink = createShareLink(`inventory/${inventoryId}`);
    await Share.share({ message: deepLink });
  };

  const handleMenuOption = async (action: string) => {
    switch (action) {
      case "share":
        await shareInventory();
        break;
      case "edit-location":
        mixpanel.track("Inventory Details Menu Action", {
          action: "edit-location",
          inventoryId,
        });
        router.push(`/inventory/${inventoryId}/select-location`);
        break;
      case "edit-details":
        mixpanel.track("Inventory Details Menu Action", {
          action: "edit-details",
          inventoryId,
        });
        router.push(`/inventory/${inventoryId}/edit-details`);
        break;
      case "link-equipment":
        mixpanel.track("Inventory Details Menu Action", {
          action: "link-equipment",
          inventoryId,
        });
        router.push(`/inventory/${inventoryId}/select-equipment`);
        break;
      case "remove-equipment":
        ConfirmationAlert.show({
          title: "Remove Equipment",
          message: `Are you sure you want to remove ${inventory?.equipment?.name} from this inventory?`,
          confirmText: "Remove",
          onConfirm: async () => {
            try {
              await updateInventory({ equipmentId: null } as any);
              mixpanel.track("Equipment Removed from Inventory", {
                equipmentId: inventory?.equipment?.id,
                equipmentName: inventory?.equipment?.name,
                inventoryId,
              });
              toast.success("Equipment removed");
            } catch (error) {
              console.error("Error removing equipment:", error);
              toast.error("Failed to remove equipment");
            }
          },
          onCancel: () => {},
        });
        break;
    }
  };

  const handleDeleteInventory = async () => {
    try {
      await deleteInventory();

      mixpanel.track("Inventory Deleted", {
        inventoryId,
        inventoryName: inventory?.name,
      });

      router.dismissTo("/more/inventory");
      toast.success("Inventory deleted successfully");
    } catch (error) {
      console.error("Error deleting inventory:", error);
      toast.error("Failed to delete inventory");
    }
  };

  const tabOptions = [
    { label: "Info", value: "Info" },
    { label: "Notes", value: "Notes" },
    { label: "Logs", value: "Logs" },
    { label: "Pins", value: "Pins", badgeCount: inventory?.pinsCount },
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
                <TouchableOpacity
                  style={[
                    styles.addPinButtonContainer,
                    {
                      backgroundColor: Colors.blue.light,
                      borderColor: Colors.ui.border,
                    },
                  ]}
                  disabled={isLoading || !inventory}
                  onPress={() => {
                    mixpanel.track("Inventory Details New Pin", {
                      inventoryId,
                    });
                    router.push({
                      pathname: "/(protected)/pins/new",
                      params: { inventoryId },
                    });
                  }}
                  activeOpacity={0.7}
                >
                  <View style={styles.addPinButtonContent}>
                    <Ionicons name="add" size={16} color={Colors.blue.medium} />
                    <Text
                      style={[
                        styles.addPinButtonText,
                        { color: Colors.blue.medium },
                      ]}
                    >
                      Pin
                    </Text>
                  </View>
                </TouchableOpacity>
                <InventoryDetailsMenu
                  trigger={
                    <TouchableOpacity
                      disabled={isLoading || !inventory}
                      activeOpacity={0.7}
                    >
                      <MenuButton />
                    </TouchableOpacity>
                  }
                  inventory={inventory}
                  onOptionSelect={handleMenuOption}
                  onDeleteInventory={handleDeleteInventory}
                  disabled={isLoading || !inventory}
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
            <InfoTab inventoryId={inventoryId} />
          </View>
          {activeTab === "Notes" && <NotesTab inventoryId={inventoryId} />}
          {activeTab === "Logs" && <LogsTab inventoryId={inventoryId} />}
          {activeTab === "Pins" && <RelatedPinsTab inventoryId={inventoryId} />}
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
  addPinButtonContainer: {
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  addPinButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  addPinButtonText: {
    fontSize: 13,
    fontWeight: "500",
  },
});
