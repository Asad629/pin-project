import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { SummaryBanner } from "features/daily-summary";
import {
  DueSoonPins,
  OutOfServiceEquipment,
  PinScopeSummary,
  YourProjects,
} from "features/overview";
import { useOutOfServiceEquipment } from "hooks/equipment";
import { useOverviewPins } from "hooks/pins";
import useUserServices from "hooks/users/useUserServices";
import { useCallback, useEffect, useState } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Spinner } from "shared/components";
import {
  getDndSummaryLines,
  isDndCurrentlyInEffect,
} from "shared/utils/dndUtils";
import { useIncidentList } from "src/hooks/incidents";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import { useUserProfile } from "src/stores";

function getGreeting() {
  const hour = new Date().getHours();

  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";

  return "Good evening";
}

export default function Overview() {
  const Colors = useThemeColors();
  const router = useRouter();
  const userProfile = useUserProfile();
  const { pins: userPins, counts, isLoading, refetch } = useOverviewPins();
  const { totalCount: incidentCount, refetch: refetchIncidents } =
    useIncidentList({
      limit: 0,
      offset: 0,
    });
  const { refetch: refetchEquipment } = useOutOfServiceEquipment();
  const { user } = useUserServices();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetch(), refetchIncidents(), refetchEquipment()]);
    setRefreshing(false);
  }, [refetch, refetchIncidents, refetchEquipment]);

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Overview" });
  }, []);

  const [, setTick] = useState(0);
  useFocusEffect(
    useCallback(() => {
      setTick((t) => t + 1);
    }, []),
  );

  const showDndBanner = user ? isDndCurrentlyInEffect(user) : false;
  const dndLines = user ? getDndSummaryLines(user) : [];
  const firstName = userProfile?.firstName?.trim() || "there";

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: Colors.ui.background }]}
      contentInsetAdjustmentBehavior="automatic"
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      contentContainerStyle={styles.scrollView}
    >
      {isLoading && !refreshing ? (
        <Spinner size="small" />
      ) : (
        <>
          <View style={styles.topSection}>
            <View style={styles.greetingSection}>
              <Text
                style={[styles.greetingTitle, { color: Colors.ui.text }]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {getGreeting()}, {firstName}
              </Text>
              <Text
                style={[
                  styles.greetingSubtitle,
                  { color: Colors.ui.textSecondary },
                ]}
              >
                Here&apos;s what&apos;s happening today
              </Text>
            </View>
            {!userProfile?.profilePicture && (
              <TouchableOpacity
                style={[
                  styles.photoBanner,
                  { backgroundColor: Colors.ui.card },
                ]}
                onPress={() => router.push("/more/account")}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.photoIconContainer,
                    { backgroundColor: Colors.blue.light },
                  ]}
                >
                  <Ionicons
                    name="camera-outline"
                    size={18}
                    color={Colors.blue.medium}
                  />
                </View>
                <View style={styles.dndTextContainer}>
                  <Text style={[styles.dndTitle, { color: Colors.ui.text }]}>
                    Add a profile photo
                  </Text>
                  <Text
                    style={[styles.dndSubtitle, { color: Colors.ui.textMuted }]}
                  >
                    Help your team recognize you
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={Colors.ui.textSecondary}
                />
              </TouchableOpacity>
            )}
            {showDndBanner && (
              <TouchableOpacity
                style={[
                  styles.dndBanner,
                  { backgroundColor: Colors.purple.light },
                ]}
                onPress={() => router.push("/more/dnd-schedule")}
              >
                <Ionicons name="moon" size={16} color={Colors.purple.medium} />
                <View style={styles.dndTextContainer}>
                  <Text
                    style={[styles.dndTitle, { color: Colors.purple.medium }]}
                  >
                    Do Not Disturb
                  </Text>
                  {dndLines.map((line, i) => (
                    <Text
                      key={i}
                      style={[
                        styles.dndSubtitle,
                        { color: Colors.ui.textMuted },
                      ]}
                    >
                      {line}
                    </Text>
                  ))}
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={Colors.ui.textSecondary}
                />
              </TouchableOpacity>
            )}
            <SummaryBanner />
            <PinScopeSummary counts={counts} incidentCount={incidentCount} />
          </View>

          <DueSoonPins pins={userPins} />
          <YourProjects />
          <OutOfServiceEquipment />
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    paddingHorizontal: 16,
    paddingBottom: 100,
    gap: 12,
  },
  topSection: {
    marginTop: 12,
    gap: 8,
  },
  greetingSection: {
    gap: 4,
    marginBottom: 4,
  },
  greetingTitle: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: "700",
  },
  greetingSubtitle: {
    fontSize: 15,
    lineHeight: 20,
  },
  photoBanner: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 10,
  },
  photoIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  dndBanner: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 8,
  },
  dndTextContainer: {
    flex: 1,
  },
  dndTitle: {
    fontSize: 14,
    fontWeight: "500",
  },
  dndSubtitle: {
    fontSize: 12,
  },
});
