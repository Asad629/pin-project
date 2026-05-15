import { Feather } from "@expo/vector-icons";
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
import useEquipmentPins from "src/hooks/equipment/useEquipmentPins";
import { useThemeColors } from "src/hooks/useThemeColors";
import {
  consolidateRecurringSeries,
  type RecurringPinListItem,
} from "src/shared/recurringPins";
import { useLevels } from "src/stores/tenantStore";
import { formatLocationWithLevel } from "src/utils/levels";

import type { PinWithSeriesCount } from "@pin/contracts/entities";

interface RelatedPinsProps {
  equipmentId: string;
}

export default function RelatedPins({ equipmentId }: RelatedPinsProps) {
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
  } = useEquipmentPins(equipmentId, showCompleted);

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
        styles.listContent,
        listItems.length === 0 && styles.emptyListContainer,
      ]}
      data={listItems}
      keyExtractor={(item) =>
        item.type === "pin" ? item.pin.id : `recurring-series-${item.seriesId}`
      }
      renderItem={renderItem}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          progressViewOffset={15}
        />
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
            <View
              style={[
                styles.iconContainer,
                { backgroundColor: Colors.ui.separator },
              ]}
            >
              <Feather
                name="map-pin"
                size={40}
                color={Colors.ui.textSecondary}
              />
            </View>
            <Text style={[styles.title, { color: Colors.ui.text }]}>
              {showCompleted ? "No Completed Pins" : "No Active Pins"}
            </Text>
            <Text
              style={[styles.description, { color: Colors.ui.textSecondary }]}
            >
              {showCompleted
                ? "No completed pins for this equipment."
                : "No active pins for this equipment."}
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
  listContent: {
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
    justifyContent: "center",
    alignItems: "center",
    marginTop: 100,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    lineHeight: 22,
    textAlign: "center",
  },
  loadingFooter: {
    paddingVertical: 20,
    alignItems: "center",
  },
});
