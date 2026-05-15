import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { usePinDetails } from "hooks";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Platform,
  Share,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ConfirmationAlert,
  FollowButton,
  HeaderLeft,
  MenuButton,
} from "shared/components";
import {
  RecurringScopeModal,
  formatInstanceDate,
  getEditScopeOptions,
  getFollowScopeOptions,
} from "shared/components/modals";
import { createShareLink } from "shared/utils";
import { toast } from "sonner-native";
import { useChatUnreadCount } from "src/features/chat";
import { RemoveEquipmentModal } from "src/features/pin-details/components";
import PinDetailsMenu from "src/features/pin-details/components/PinDetailsMenu";
import { Chat, Info } from "src/features/pin-details/tabs";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import SegmentedTabBar from "src/shared/components/ui/SegmentedTabBar";
import { useUserProfile } from "src/stores";

type TabValue = "Info" | "Chat";

function InfoTab({
  isUpdating,
  isDeletingPin,
}: {
  isUpdating: boolean;
  isDeletingPin: boolean;
}) {
  const { id: pinId } = useLocalSearchParams<{ id: string }>();

  return (
    <Info pinId={pinId} isUpdating={isUpdating} isDeletingPin={isDeletingPin} />
  );
}

function ChatTab({ isVisible }: { isVisible: boolean }) {
  const { id: pinId, messageId } = useLocalSearchParams<{
    id: string;
    messageId?: string;
  }>();
  return <Chat pinId={pinId} isVisible={isVisible} messageId={messageId} />;
}

export default function PinDetailsLayout() {
  const Colors = useThemeColors();
  const { id: pinId, tab } = useLocalSearchParams<{
    id: string;
    tab?: string;
    messageId?: string;
  }>();
  const router = useRouter();
  const userProfile = useUserProfile();
  const insets = useSafeAreaInsets();
  const [isRemoveEquipmentModalVisible, setIsRemoveEquipmentModalVisible] =
    useState(false);
  const [isRemovingEquipment, setIsRemovingEquipment] = useState(false);
  const [isPriorityModalVisible, setIsPriorityModalVisible] = useState(false);
  const [isFollowModalVisible, setIsFollowModalVisible] = useState(false);

  const {
    pin: pinDetails,
    updatePin: updatePinMutation,
    deletePin,
    updateFollowers,
    isUpdatingFollowers,
    isUpdatingPin,
    isDeletingPin,
    isLoading,
    amIFollower,
  } = usePinDetails(pinId, {}, userProfile.id);

  useEffect(() => {
    // Dismiss if pinId is invalid or if query completed but no data
    if (!pinId || pinId === "undefined" || (!isLoading && !pinDetails)) {
      router.dismiss();
      toast.error("Pin no longer available");
      return;
    }
  }, [pinId, pinDetails?.id, isLoading, router]);

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Pin Details" });
  }, []);

  // Get unread chat messages count
  const unreadChatCount = useChatUnreadCount("pin", pinId);

  const updatePriority = async () => {
    const isChildRecurringPin = !!pinDetails?.recurrenceId;

    if (isChildRecurringPin) {
      setIsPriorityModalVisible(true);
    } else {
      await performPriorityUpdate();
    }
  };

  const performPriorityUpdate = async (
    scope?: "this_instance" | "this_and_future",
  ) => {
    try {
      const updateObject: any = {
        urgent: !pinDetails.urgent,
      };

      if (scope) {
        updateObject.updateScope = scope;
      }

      await updatePinMutation({
        pinId: pinDetails.id,
        updateObject,
      });

      toast.success(
        pinDetails.urgent ? "High priority removed" : "Marked as high priority",
      );

      setIsPriorityModalVisible(false);
    } catch (error) {
      console.log(error, "error in updatePriority");
      toast.error("Failed to update priority");
    }
  };

  const optionSelectedHandler = async (optionId: string) => {
    if (optionId === "edit-location") {
      router.push(`/pins/${pinId}/select-location`);
    } else if (optionId === "edit") {
      router.push(`/pins/${pinId}/edit-pin`);
    } else if (optionId === "priority") {
      await updatePriority();
    } else if (optionId === "share") {
      await sharePin();
    } else if (optionId === "link-equipment") {
      router.push(`/pins/${pinId}/select-equipment`);
    } else if (optionId === "remove-equipment") {
      await removeEquipment();
    } else if (optionId === "add-to-project") {
      router.push(`/pins/${pinId}/select-project`);
    } else if (optionId === "manage-group") {
      router.push(`/pins/${pinId}/manage-group`);
    } else if (optionId === "view-logs") {
      router.push(`/pins/${pinId}/logs`);
    } else if (optionId === "mark-as-incident") {
      mixpanel.track("mark_as_incident_initiated");
      router.push(`/pins/${pinId}/convert-to-incident`);
    }
  };

  const removeEquipment = async () => {
    const isChildRecurringPin = !!pinDetails?.recurrenceId;

    if (isChildRecurringPin) {
      // Check if equipment is "this instance only" by comparing with template
      const recurrenceData = pinDetails?.recurrence;
      const templateEquipmentId = recurrenceData?.equipmentId;
      const currentEquipmentId = pinDetails?.equipment?.id;

      // If current equipment is not in template, it's "this instance only"
      const isThisInstanceOnly =
        currentEquipmentId && templateEquipmentId !== currentEquipmentId;

      if (isThisInstanceOnly) {
        // Equipment is only on this instance - skip modal, show simple confirmation
        ConfirmationAlert.show({
          title: "Remove Equipment",
          message: `Are you sure you want to remove ${pinDetails?.equipment?.name} from this pin?`,
          confirmText: "Remove",
          onConfirm: async () => {
            try {
              await updatePinMutation({
                pinId,
                updateObject: {
                  equipmentId: null,
                  updateScope: "this_instance",
                },
              });

              mixpanel.track("Equipment Removed from Pin", {
                equipmentId: pinDetails?.equipment?.id,
                equipmentName: pinDetails?.equipment?.name,
                pinId: pinId,
                scope: "this_instance",
              });

              toast.success("Equipment removed");
            } catch (error) {
              console.error("Error removing equipment:", error);
              toast.error("Failed to remove equipment");
            }
          },
          onCancel: () => {},
          destructive: true,
        });
      } else {
        // Equipment is in template - show scope selection modal
        setIsRemoveEquipmentModalVisible(true);
      }
    } else {
      // Show regular confirmation alert for non-recurring pins
      ConfirmationAlert.show({
        title: "Remove Equipment",
        message: `Are you sure you want to remove ${pinDetails?.equipment?.name} from this pin?`,
        confirmText: "Remove",
        onConfirm: async () => {
          try {
            await updatePinMutation({
              pinId,
              updateObject: {
                equipmentId: null,
              },
            });

            mixpanel.track("Equipment Removed from Pin", {
              equipmentId: pinDetails?.equipment?.id,
              equipmentName: pinDetails?.equipment?.name,
              pinId: pinId,
            });

            toast.success("Equipment removed");
          } catch (error) {
            console.error("Error removing equipment:", error);
            toast.error("Failed to remove equipment");
          }
        },
        onCancel: () => {},
        destructive: true,
      });
    }
  };

  const handleRemoveEquipmentConfirm = async (
    scope: "this_instance" | "this_and_future",
  ) => {
    setIsRemovingEquipment(true);
    try {
      await updatePinMutation({
        pinId,
        updateObject: {
          equipmentId: null,
          updateScope: scope,
        },
      });

      mixpanel.track("Equipment Removed from Pin", {
        equipmentId: pinDetails?.equipment?.id,
        equipmentName: pinDetails?.equipment?.name,
        pinId: pinId,
        scope,
      });

      const scopeMessage =
        scope === "this_instance"
          ? "Equipment removed from this instance"
          : "Equipment removed from this and future instances";

      toast.success(scopeMessage);

      setIsRemoveEquipmentModalVisible(false);
    } catch (error) {
      console.error("Error removing equipment:", error);
      toast.error("Failed to remove equipment");
    } finally {
      setIsRemovingEquipment(false);
    }
  };

  const deletePinHandler = async () => {
    try {
      const deletedPinId = pinDetails.id;
      await deletePin(deletedPinId);
      router.dismissTo("/(protected)/(tabs)/pins");
      toast("Pin deleted", {
        action: {
          label: "Undo",
          onClick: async () => {
            try {
              await updatePinMutation({
                pinId: deletedPinId,
                updateObject: { deletedAt: null },
              });
              toast.success("Pin restored");
              router.push(`/(protected)/pins/${deletedPinId}`);
            } catch (error) {
              console.log(error, "error in restorePin");
              toast.error("Failed to restore pin");
            }
          },
        },
      });
    } catch (error) {
      console.log(error, "error in deletePinHandler");
      toast.error("There was an error deleting the pin");
    }
  };

  const sharePin = async () => {
    try {
      mixpanel.track("Pin Shared", { pinId: pinId });

      const deepLink = createShareLink(`pins/${pinId}`);
      await Share.share({ message: deepLink });
    } catch (error) {
      console.log(error, "error in sharePin");
    }
  };

  // Helper function to toggle follow status with proper error handling
  const toggleFollowStatus = async (
    scope?: "this_instance" | "this_and_future",
  ) => {
    if (!pinId || !userProfile.id) return;

    const followerIds = pinDetails?.followers?.map((f) => f.id) || [];
    const newFollowerIds = amIFollower
      ? followerIds.filter((id) => id !== userProfile.id)
      : [...followerIds, userProfile.id];

    try {
      await updateFollowers({
        pinId,
        followerIds: newFollowerIds,
        ...(scope && { updateScope: scope }),
      });
    } catch (error) {
      console.error("Error updating followers:", error);
      toast.error(`Failed to ${amIFollower ? "unfollow" : "follow"}`);
    }
  };

  const handleFollowModalConfirm = async (
    scope: "this_instance" | "this_and_future",
  ) => {
    // Track which scope was selected for analytics
    mixpanel.track("Recurring Pin Follow Scope Selected", {
      action: amIFollower ? "unfollow" : "follow",
      scope,
    });

    await toggleFollowStatus(scope);
    setIsFollowModalVisible(false);
  };

  const getTabFromParam = useCallback((tabParam?: string): TabValue => {
    if (tabParam === "chat") return "Chat";
    return "Info";
  }, []);

  const [activeTab, setActiveTab] = useState<TabValue>(() =>
    getTabFromParam(tab),
  );

  // Update active tab when URL param changes
  useEffect(() => {
    const newTab = getTabFromParam(tab);
    setActiveTab(newTab);
  }, [tab, getTabFromParam]);

  const handleTabChange = useCallback((value: string) => {
    const newTab = value as TabValue;
    setActiveTab(newTab);

    // Track analytics
    if (newTab === "Chat") {
      mixpanel.track("Page Viewed", { page: "Pin Details - Chat" });
    }
  }, []);

  const tabOptions = useMemo(
    () => [
      { label: "Info", value: "Info" },
      { label: "Chat", value: "Chat", badgeCount: unreadChatCount },
    ],
    [unreadChatCount],
  );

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
                  disabled={isLoading || isUpdatingFollowers}
                  onPress={() => {
                    if (pinId && userProfile.id) {
                      mixpanel.track("Follow Button Clicked", {
                        action: amIFollower ? "unfollow" : "follow",
                      });

                      const isChildRecurringPin = !!pinDetails?.recurrenceId;

                      if (isChildRecurringPin) {
                        setIsFollowModalVisible(true);
                      } else {
                        // Non-recurring pin: original behavior (no scope)
                        if (amIFollower) {
                          ConfirmationAlert.show({
                            title: "Unfollow Pin",
                            message:
                              "Are you sure you want to unfollow this pin?",
                            confirmText: "Unfollow",
                            cancelText: "Cancel",
                            destructive: true,
                            onConfirm: () => toggleFollowStatus(),
                            onCancel: () => {},
                          });
                        } else {
                          toggleFollowStatus();
                        }
                      }
                    }
                  }}
                >
                  <FollowButton isFollowing={amIFollower} />
                </TouchableOpacity>

                <PinDetailsMenu
                  trigger={
                    <TouchableOpacity
                      onPress={() => mixpanel.track("Pin Details Menu Opened")}
                      disabled={isUpdatingPin || isDeletingPin}
                      activeOpacity={0.7}
                    >
                      <MenuButton />
                    </TouchableOpacity>
                  }
                  pinDetails={pinDetails}
                  onOptionSelect={optionSelectedHandler}
                  onDeletePin={deletePinHandler}
                  disabled={isLoading || isUpdatingPin || isDeletingPin}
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
          showBadges={true}
        />

        <View style={styles.content}>
          <View
            style={activeTab === "Info" ? styles.activeTab : styles.inactiveTab}
          >
            <InfoTab isUpdating={isUpdatingPin} isDeletingPin={isDeletingPin} />
          </View>
          <View
            style={activeTab === "Chat" ? styles.activeTab : styles.inactiveTab}
          >
            <ChatTab isVisible={activeTab === "Chat"} />
          </View>
        </View>
      </View>

      <RemoveEquipmentModal
        isVisible={isRemoveEquipmentModalVisible}
        onDismiss={() => setIsRemoveEquipmentModalVisible(false)}
        onConfirm={handleRemoveEquipmentConfirm}
        pinDetails={pinDetails}
        isLoading={isRemovingEquipment}
      />

      {/* Priority modal - only for child recurring pins */}
      {pinDetails?.recurrenceId && pinDetails?.dueDateTime && (
        <RecurringScopeModal
          visible={isPriorityModalVisible}
          onCancel={() => setIsPriorityModalVisible(false)}
          onConfirm={performPriorityUpdate}
          title="Edit Recurring Pin"
          subtitle="Choose which instances to edit"
          contextTitle={
            pinDetails.urgent ? "Remove high priority" : "Mark as high priority"
          }
          contextDescription="Priority status will be updated for the selected instances."
          options={getEditScopeOptions(
            formatInstanceDate(pinDetails.dueDateTime),
          )}
          infoText="Past instances will not be affected by your changes"
          confirmButtonText="Update"
        />
      )}

      {/* Follow/Unfollow modal for recurring pins */}
      <RecurringScopeModal
        visible={isFollowModalVisible}
        onCancel={() => setIsFollowModalVisible(false)}
        onConfirm={handleFollowModalConfirm}
        title={`${amIFollower ? "Unfollow" : "Follow"} Recurring Pin`}
        subtitle={`Choose which instances to ${amIFollower ? "unfollow" : "follow"}`}
        contextTitle={
          amIFollower ? "Unfollow notifications" : "Follow notifications"
        }
        contextDescription="This controls who receives updates and status-change notifications."
        options={getFollowScopeOptions(
          amIFollower,
          formatInstanceDate(
            pinDetails?.dueDateTime || new Date().toISOString(),
          ),
        )}
        infoText={
          amIFollower
            ? "Past instances will not be affected"
            : "You will be notified about updates and status changes"
        }
        confirmButtonText={amIFollower ? "Unfollow" : "Follow"}
        confirmButtonColor={
          amIFollower ? Colors.red.medium : Colors.blue.medium
        }
        isLoading={isUpdatingFollowers}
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
    flexDirection: "row",
    alignItems: "center",
    marginLeft: Platform.OS === "ios" && Platform.isPad ? 70 : 0,
  },
  headerRightContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    fontSize: 16,
    textAlign: "center",
  },
});
