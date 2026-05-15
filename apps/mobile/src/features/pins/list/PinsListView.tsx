import type {
  FeedItem,
  PinGroupListItem,
  PinListItem,
} from "@pin/contracts/entities";
import { useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
} from "react-native";
import { Spinner } from "shared/components";
import { STATUS_OPTIONS_MAP } from "src/constants";
import { usePinFilters, usePinList } from "src/hooks/pins";
import { useThemeColors } from "src/hooks/useThemeColors";
import {
  useActiveOwnershipFilter,
  useFiltersActions,
  useHasActiveFilters,
} from "src/stores/filtersStore";
import { useLevels } from "src/stores/tenantStore";
import { formatLocationWithLevel } from "src/utils/levels";
import { getPinRecurrenceState } from "src/utils/pinHelpers";

import EmptyPinsList from "./EmptyPinsList";
import PinCard from "./PinCard";
import PinGroupCard from "./PinGroupCard";

export default function PinsListView() {
  const Colors = useThemeColors();
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const router = useRouter();
  const levels = useLevels();
  const hasActiveFilters = useHasActiveFilters();
  const { clearAllFilters } = useFiltersActions();
  const activeOwnershipFilter = useActiveOwnershipFilter();

  const showGroups =
    activeOwnershipFilter !== "assigned" &&
    activeOwnershipFilter !== "following";
  const filters = usePinFilters({ showGroups });
  const {
    feedItems,
    isLoading,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = usePinList(filters);

  const onRefresh = useCallback(async (): Promise<void> => {
    try {
      setRefreshing(true);
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  const handlePinPress = (pin: PinListItem): void => {
    router.push(`/(protected)/pins/${pin.id}`);
  };

  const handleGroupPress = (group: { id: string }): void => {
    router.push(`/(protected)/groups/${group.id}` as any);
  };

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const renderItem = useCallback(
    ({ item }: { item: FeedItem }) => {
      if (item.itemType === "group") {
        const group = item as PinGroupListItem;
        return (
          <PinGroupCard
            title={group.title}
            description={group.description}
            pinCount={group.pinCount}
            previewPins={group.previewPins}
            onPress={() => handleGroupPress(group)}
          />
        );
      }

      const pin = item as PinListItem;
      const { isRecurring, isPaused } = getPinRecurrenceState(pin);

      return (
        <PinCard
          isUser={!!pin?.assignee}
          department={pin.department}
          assignee={pin.assignee}
          title={pin.title}
          createdAt={pin.createdAt}
          urgent={pin.urgent}
          onPress={() => handlePinPress(pin)}
          dueDateTime={pin.dueDateTime}
          resolved={!!pin.completion}
          completedAt={pin.completion?.completedAt}
          isPrivate={pin.isPrivate}
          locationName={formatLocationWithLevel(
            pin.location?.name,
            pin.levelId,
            levels,
          )}
          status={STATUS_OPTIONS_MAP[pin.status]}
          equipmentName={pin.equipment?.name}
          isRecurring={isRecurring}
          isPaused={isPaused}
          isCancelled={pin.status === "CANCELLED"}
          convertedToIncident={!!pin.convertedToIncident}
          projectName={pin.projects?.[0]?.title}
        />
      );
    },
    [handlePinPress, handleGroupPress, levels],
  );

  const keyExtractor = useCallback(
    (item: FeedItem) => `${item.itemType}-${item.id}`,
    [],
  );

  const ListFooter = useMemo(() => {
    if (!isFetchingNextPage) return null;
    return (
      <View style={styles.loadingFooter}>
        <ActivityIndicator size="small" color={Colors.ui.textMuted} />
      </View>
    );
  }, [isFetchingNextPage, Colors]);

  return (
    <View style={styles.container}>
      {isLoading && !refreshing && <Spinner overlay />}
      <FlatList<FeedItem>
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            progressViewOffset={15}
          />
        }
        contentContainerStyle={styles.listContainer}
        style={[styles.flatList, { backgroundColor: Colors.ui.background }]}
        data={feedItems}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.5}
        ListFooterComponent={ListFooter}
        ListEmptyComponent={
          !isLoading ? (
            <EmptyPinsList
              hasActiveFilters={hasActiveFilters}
              onClearFilters={clearAllFilters}
            />
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flatList: {},
  listContainer: {
    paddingBottom: 160,
    padding: 12,
    gap: 8,
  },
  loadingFooter: {
    paddingVertical: 16,
    alignItems: "center",
  },
});
