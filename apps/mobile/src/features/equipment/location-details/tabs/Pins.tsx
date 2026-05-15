import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { STATUS_OPTIONS_MAP } from "src/constants";
import PinCard from "src/features/pins/list/PinCard";
import useLocationPins from "src/hooks/locations/useLocationPins";
import { useThemeColors } from "src/hooks/useThemeColors";
import {
  consolidateRecurringSeries,
  type RecurringPinListItem,
} from "src/shared/recurringPins";
import { useLevels } from "src/stores/tenantStore";
import { formatLocationWithLevel } from "src/utils/levels";

import type { PinWithSeriesCount } from "@pin/contracts/entities";

interface PinsProps {
  locationId: string;
}

export default function Pins({ locationId }: PinsProps) {
  const Colors = useThemeColors();
  const router = useRouter();
  const levels = useLevels();
  const [refreshing, setRefreshing] = useState(false);
  const [showCompleted, setShowCompleted] = useState(false);

  const {
    pins,
    isLoading,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useLocationPins(locationId, showCompleted);

  // Consolidate recurring series
  const listItems = useMemo(() => consolidateRecurringSeries(pins), [pins]);

  const handlePinPress = (
    pin: PinWithSeriesCount,
    options?: { openAllInstances?: boolean },
  ) => {
    const shouldOpenAllInstances = !!options?.openAllInstances;
    if (shouldOpenAllInstances) {
      router.push(`/(protected)/pins/${pin.id}?openAllInstances=1`);
      return;
    }
    router.push(`/(protected)/pins/${pin.id}`);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const renderItem = ({ item }: { item: RecurringPinListItem }) => {
    if (item.type === "recurringSeries") {
      const { representativePin, pins, instanceCount } = item;
      const isSeriesUrgent = pins.some(
        (t) => t.urgent && !t.completion && t.status !== "CANCELLED",
      );

      return (
        <PinCard
          isUser={!!representativePin?.assignee}
          department={representativePin.department}
          assignee={representativePin.assignee}
          title={representativePin.title}
          createdAt={representativePin.createdAt}
          urgent={isSeriesUrgent}
          onPress={() =>
            handlePinPress(representativePin, { openAllInstances: true })
          }
          dueDateTime={representativePin.dueDateTime}
          resolved={!!representativePin.completion}
          completedAt={representativePin.completion?.completedAt}
          isPrivate={representativePin.isPrivate}
          locationName={formatLocationWithLevel(
            representativePin.location?.name,
            representativePin.levelId,
            levels,
          )}
          status={STATUS_OPTIONS_MAP[representativePin.status]}
          equipmentName={representativePin.equipment?.name}
          isRecurring={true}
          isCancelled={representativePin.status === "CANCELLED"}
          recurringSeriesCount={instanceCount}
        />
      );
    }

    const pin = item.pin;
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
        isRecurring={!!pin.recurrenceId}
        isCancelled={pin.status === "CANCELLED"}
      />
    );
  };

  return (
    <FlatList<RecurringPinListItem>
      style={[styles.container, { backgroundColor: Colors.ui.background }]}
      contentContainerStyle={[
        styles.listContainer,
        listItems.length === 0 && styles.emptyListContainer,
      ]}
      data={listItems}
      keyExtractor={(item) =>
        item.type === "pin" ? item.pin.id : `recurring-series-${item.seriesId}`
      }
      renderItem={renderItem}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      onEndReached={handleLoadMore}
      onEndReachedThreshold={0.5}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={
        <View style={styles.toggleRow}>
          <Text
            style={[styles.toggleLabel, { color: Colors.ui.textSecondary }]}
          >
            Show Completed
          </Text>
          <Switch
            value={showCompleted}
            onValueChange={setShowCompleted}
            trackColor={{ false: Colors.ui.border, true: Colors.green.medium }}
            thumbColor="white"
            ios_backgroundColor={Colors.ui.border}
          />
        </View>
      }
      ListEmptyComponent={
        !isLoading ? (
          <View style={styles.emptyContainer}>
            <Text
              style={[styles.emptyText, { color: Colors.ui.textSecondary }]}
            >
              {showCompleted
                ? "No completed pins at this location"
                : "No active pins at this location"}
            </Text>
          </View>
        ) : null
      }
      ListFooterComponent={
        isFetchingNextPage ? (
          <View style={styles.loadingFooter}>
            <ActivityIndicator size="small" color={Colors.ui.textSecondary} />
          </View>
        ) : null
      }
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContainer: {
    padding: 16,
    gap: 12,
    paddingBottom: 80,
  },
  emptyListContainer: {
    flexGrow: 1,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  toggleLabel: {
    fontSize: 14,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    paddingTop: 40,
  },
  emptyText: {
    fontSize: 16,
  },
  loadingFooter: {
    paddingVertical: 20,
    alignItems: "center",
  },
});
