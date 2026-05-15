import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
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
  Spinner,
} from "shared/components";
import { createShareLink } from "shared/utils";
import { toast } from "sonner-native";
import { useChatUnreadCount } from "src/features/chat";
import IncidentDetailsMenu from "src/features/incident-details/components/IncidentDetailsMenu";
import { Chat, Info, Report } from "src/features/incident-details/tabs";
import { useIncidentDetails } from "src/hooks/incidents";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import SegmentedTabBar from "src/shared/components/ui/SegmentedTabBar";
import { useUserProfile } from "src/stores";

type TabValue = "Info" | "Report" | "Chat";

function InfoTab() {
  const { id: incidentId } = useLocalSearchParams<{ id: string }>();
  return <Info incidentId={incidentId} />;
}

function ReportTab() {
  const { id: incidentId } = useLocalSearchParams<{ id: string }>();
  return <Report incidentId={incidentId} />;
}

function ChatTab({ isVisible }: { isVisible: boolean }) {
  const { id: incidentId, messageId } = useLocalSearchParams<{
    id: string;
    messageId?: string;
  }>();
  return (
    <Chat incidentId={incidentId} isVisible={isVisible} messageId={messageId} />
  );
}

export default function IncidentDetailsScreen() {
  const { id: incidentId, tab } = useLocalSearchParams<{
    id: string;
    tab?: string;
    messageId?: string;
  }>();
  const router = useRouter();
  const Colors = useThemeColors();
  const userProfile = useUserProfile();
  const insets = useSafeAreaInsets();
  const {
    incident,
    isLoading,
    updateFollowers,
    isUpdatingFollowers,
    updateIncident: updateIncidentMutation,
    isUpdatingIncident,
    amIFollower,
  } = useIncidentDetails(incidentId, {}, userProfile?.id);

  const unreadChatCount = useChatUnreadCount("incident", incidentId);

  useEffect(() => {
    if (
      !incidentId ||
      incidentId === "undefined" ||
      (!isLoading && !incident)
    ) {
      router.dismiss();
      toast("Incident no longer available");
    }
  }, [incidentId, incident?.id, isLoading]);

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Incident Details" });
  }, []);

  const toggleFollowStatus = useCallback(async () => {
    if (!incidentId || !userProfile?.id) return;

    const followerIds = incident?.followers?.map((f) => f.id) || [];
    const newFollowerIds = amIFollower
      ? followerIds.filter((id) => id !== userProfile.id)
      : [...followerIds, userProfile.id];

    try {
      await updateFollowers({
        incidentId,
        followerIds: newFollowerIds,
      });
    } catch {
      toast.error(`Failed to ${amIFollower ? "unfollow" : "follow"}`);
    }
  }, [
    incidentId,
    userProfile?.id,
    incident?.followers,
    amIFollower,
    updateFollowers,
  ]);

  const handleFollowPress = useCallback(() => {
    if (!incidentId || !userProfile?.id) return;

    mixpanel.track("Incident Follow Button Clicked", {
      action: amIFollower ? "unfollow" : "follow",
    });

    if (amIFollower) {
      ConfirmationAlert.show({
        title: "Unfollow Incident",
        message: "Are you sure you want to unfollow this incident?",
        confirmText: "Unfollow",
        cancelText: "Cancel",
        destructive: true,
        onConfirm: toggleFollowStatus,
        onCancel: () => {},
      });
    } else {
      toggleFollowStatus();
    }
  }, [incidentId, userProfile?.id, amIFollower, toggleFollowStatus]);

  const shareIncident = useCallback(async () => {
    if (!incident) return;
    mixpanel.track("Incident Shared", { incidentId });
    const deepLink = createShareLink(`incidents/${incidentId}`);
    await Share.share({ message: deepLink });
  }, [incident, incidentId]);

  const handleMenuOptionSelect = useCallback(
    async (optionId: string) => {
      if (optionId === "share") {
        await shareIncident();
      } else if (optionId === "edit") {
        router.push(`/incidents/${incidentId}/edit-incident`);
      } else if (optionId === "edit-location") {
        router.push(`/incidents/${incidentId}/select-location`);
      } else if (optionId === "link-equipment") {
        router.push(`/incidents/${incidentId}/select-equipment`);
      } else if (optionId === "view-logs") {
        router.push(`/incidents/${incidentId}/logs`);
      } else if (optionId === "remove-equipment") {
        ConfirmationAlert.show({
          title: "Remove Equipment",
          message: "Are you sure you want to remove the linked equipment?",
          confirmText: "Remove",
          cancelText: "Cancel",
          destructive: true,
          onConfirm: async () => {
            try {
              await updateIncidentMutation({
                incidentId,
                data: { equipmentId: null },
              });
              toast.success("Equipment removed");
            } catch {
              toast.error("Failed to remove equipment");
            }
          },
          onCancel: () => {},
        });
      }
    },
    [incidentId, router, updateIncidentMutation],
  );

  const getTabFromParam = useCallback((tabParam?: string): TabValue => {
    if (tabParam === "report") return "Report";
    if (tabParam === "chat") return "Chat";
    return "Info";
  }, []);

  const [activeTab, setActiveTab] = useState<TabValue>(() =>
    getTabFromParam(tab),
  );

  useEffect(() => {
    const newTab = getTabFromParam(tab);
    setActiveTab(newTab);
  }, [tab, getTabFromParam]);

  const handleTabChange = useCallback((value: string) => {
    const newTab = value as TabValue;
    setActiveTab(newTab);

    if (newTab === "Report") {
      mixpanel.track("Page Viewed", { page: "Incident Details - Report" });
    } else if (newTab === "Chat") {
      mixpanel.track("Page Viewed", { page: "Incident Details - Chat" });
    }
  }, []);

  const tabOptions = useMemo(
    () => [
      { label: "Info", value: "Info" },
      { label: "Reports", value: "Report" },
      { label: "Chat", value: "Chat", badgeCount: unreadChatCount },
    ],
    [unreadChatCount],
  );

  if (isLoading || !incident) {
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
                  backgroundColor: Colors.ui.background,
                  paddingTop: insets.top,
                },
              ]}
            >
              <View style={styles.headerLeftContainer}>
                <HeaderLeft />
                <MaterialCommunityIcons
                  name="shield-half-full"
                  size={30}
                  color={Colors.red.medium}
                />
              </View>
              <View style={styles.headerRightContainer}>
                <TouchableOpacity
                  disabled={isLoading || isUpdatingFollowers}
                  onPress={handleFollowPress}
                >
                  <FollowButton isFollowing={amIFollower} />
                </TouchableOpacity>
                <IncidentDetailsMenu
                  trigger={
                    <TouchableOpacity
                      onPress={() =>
                        mixpanel.track("Incident Details Menu Opened")
                      }
                      disabled={isUpdatingIncident}
                      activeOpacity={0.7}
                    >
                      <MenuButton />
                    </TouchableOpacity>
                  }
                  incidentDetails={incident}
                  onOptionSelect={handleMenuOptionSelect}
                  disabled={isLoading || isUpdatingIncident}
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
            <InfoTab />
          </View>
          {activeTab === "Report" && <ReportTab />}
          <View
            style={activeTab === "Chat" ? styles.activeTab : styles.inactiveTab}
          >
            <ChatTab isVisible={activeTab === "Chat"} />
          </View>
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
    flexDirection: "row",
    alignItems: "center",
    marginLeft: Platform.OS === "ios" && Platform.isPad ? 70 : 0,
  },
  headerRightContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
});
