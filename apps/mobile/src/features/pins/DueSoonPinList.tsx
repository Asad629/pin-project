import type { Pin } from "@pin/contracts/entities";
import { Stack, useRouter } from "expo-router";
import { useOverviewPins } from "hooks/pins";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  View,
} from "react-native";
import { STATUS_OPTIONS_MAP } from "src/constants";
import DueSoonHeader, {
  type RecurrenceFilter,
} from "src/features/pins/DueSoonHeader";
import { PinCard } from "src/features/pins/list";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import { useUserProfile } from "src/stores";
import { useLevels } from "src/stores/tenantStore";
import { formatLocationWithLevel } from "src/utils/levels";
import { getPinRecurrenceState, isRecurringPin } from "src/utils/pinHelpers";

interface DueSoonPinListProps {
  trackingPage: string;
}

const DueSoonPinList = ({ trackingPage }: DueSoonPinListProps) => {
  const Colors = useThemeColors();
  const router = useRouter();
  const levels = useLevels();
  const userProfile = useUserProfile();
  const showDepartmentDueSoonPins =
    userProfile?.role.scope !== "OWN" &&
    !!userProfile?.role.notifyDepartmentPins;
  const { pins: userPins, isLoading, refetch } = useOverviewPins();
  const [refreshing, setRefreshing] = useState(false);
  const [recurrenceFilter, setRecurrenceFilter] =
    useState<RecurrenceFilter>("non-recurring");

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: trackingPage });
  }, [trackingPage]);

  const baseDueSoonPins = useMemo(() => {
    if (!userPins) return [];
    const userId = userProfile?.id;

    return userPins
      .filter((pin) => {
        const isDueSoonCandidate =
          !pin.completion &&
          pin.status !== "CANCELLED" &&
          pin.dueDateTime != null;
        if (!isDueSoonCandidate) return false;
        if (showDepartmentDueSoonPins) return true;
        if (!userId) return false;

        const isAssignedToUser = pin.assigneeId === userId;
        const isFollowedByUser = pin.followers?.some(
          (follower) => follower.id === userId,
        );

        return isAssignedToUser || isFollowedByUser;
      })
      .sort((a, b) => {
        if (!a.dueDateTime && !b.dueDateTime) return 0;
        if (!a.dueDateTime) return 1;
        if (!b.dueDateTime) return -1;
        return (
          new Date(a.dueDateTime).getTime() - new Date(b.dueDateTime).getTime()
        );
      });
  }, [userPins, showDepartmentDueSoonPins, userProfile?.id]);

  const recurrenceCounts = useMemo(() => {
    const recurring = baseDueSoonPins.filter(isRecurringPin).length;
    const nonRecurring = baseDueSoonPins.length - recurring;
    return {
      all: baseDueSoonPins.length,
      nonRecurring,
      recurring,
    };
  }, [baseDueSoonPins]);

  const dueSoonPins = useMemo(() => {
    if (recurrenceFilter === "recurring")
      return baseDueSoonPins.filter(isRecurringPin);
    return baseDueSoonPins.filter((pin) => !isRecurringPin(pin));
  }, [baseDueSoonPins, recurrenceFilter]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handlePinPress = (pin: Pin) => {
    router.push(`/(protected)/pins/${pin.id}`);
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          headerShadowVisible: false,
          headerTransparent: Platform.OS === "ios",
          headerBackButtonDisplayMode: "minimal",
          title: "Overdue and Due Soon",
        }}
      />
      <FlatList<Pin>
        data={dueSoonPins}
        keyExtractor={(item) => item.id}
        style={[styles.list, { backgroundColor: Colors.ui.background }]}
        contentInsetAdjustmentBehavior="automatic"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            progressViewOffset={15}
          />
        }
        contentContainerStyle={styles.listContainer}
        ListHeaderComponent={
          <DueSoonHeader
            activeFilter={recurrenceFilter}
            onFilterChange={setRecurrenceFilter}
            counts={recurrenceCounts}
          />
        }
        ListEmptyComponent={
          !isLoading ? <View style={styles.emptyContainer} /> : null
        }
        renderItem={({ item }) => {
          const { isRecurring, isPaused } = getPinRecurrenceState(item);
          return (
            <PinCard
              isUser={!!item.assignee}
              department={item.department}
              assignee={item.assignee}
              title={item.title}
              createdAt={item.createdAt}
              urgent={item.urgent}
              onPress={() => handlePinPress(item)}
              dueDateTime={item.dueDateTime}
              resolved={!!item.completion}
              completedAt={item.completion?.completedAt}
              isPrivate={item.isPrivate}
              locationName={formatLocationWithLevel(
                item.location?.name,
                item.levelId,
                levels,
              )}
              status={STATUS_OPTIONS_MAP[item.status]}
              equipmentName={item.equipment?.name}
              isRecurring={isRecurring}
              isPaused={isPaused}
              convertedToIncident={!!item.convertedToIncident}
              projectName={item.projects?.[0]?.title}
            />
          );
        }}
      />
    </>
  );
};

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  listContainer: {
    paddingBottom: 160,
    padding: 12,
    gap: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 60,
  },
});

export default DueSoonPinList;
