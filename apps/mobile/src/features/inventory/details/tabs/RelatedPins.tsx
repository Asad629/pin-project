import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { ColorPalette } from "shared/colors";
import { STATUS_OPTIONS_MAP } from "src/constants";
import PinCard from "src/features/pins/list/PinCard";
import useInventoryPins from "src/hooks/inventory/useInventoryPins";
import { useThemeColors } from "src/hooks/useThemeColors";
import {
  consolidateRecurringSeries,
  type RecurringPinListItem,
} from "src/shared/recurringPins";
import { useLevels } from "src/stores/tenantStore";
import { formatLocationWithLevel } from "src/utils/levels";

import type { PinWithSeriesCount } from "@pin/contracts/entities";

interface RelatedPinsProps {
  inventoryId: string;
}

export default function RelatedPins({ inventoryId }: RelatedPinsProps) {
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);
  const router = useRouter();
  const levels = useLevels();
  const [refreshing, setRefreshing] = useState(false);

  const {
    pins,
    isLoading,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInventoryPins(inventoryId);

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
          inventoryName={representativePin.inventory?.name}
          isRecurring={true}
          isCancelled={representativePin.status === "CANCELLED"}
          recurringSeriesCount={instanceCount}
          convertedToIncident={!!representativePin.convertedToIncident}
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
        inventoryName={pin.inventory?.name}
        isRecurring={!!pin.recurrenceId}
        isCancelled={pin.status === "CANCELLED"}
        convertedToIncident={!!pin.convertedToIncident}
        projectName={pin.projects?.[0]?.title}
      />
    );
  };

  return (
    <FlatList<RecurringPinListItem>
      style={dynamicStyles.container}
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
        listItems.length > 0 ? (
          <View style={dynamicStyles.headerBanner}>
            <Feather name="info" size={14} color={colors.gray.medium} />
            <Text style={dynamicStyles.headerBannerText}>
              Pins linked to this inventory
            </Text>
          </View>
        ) : null
      }
      ListEmptyComponent={
        !isLoading ? (
          <View style={styles.emptyContainer}>
            <View style={dynamicStyles.iconContainer}>
              <Feather name="map-pin" size={40} color={colors.gray.medium} />
            </View>
            <Text style={dynamicStyles.title}>No Related Pins</Text>
            <Text style={dynamicStyles.description}>
              This inventory has no pins associated with it.
            </Text>
          </View>
        ) : null
      }
      ListFooterComponent={
        isFetchingNextPage ? (
          <View style={styles.loadingFooter}>
            <ActivityIndicator size="small" color={colors.gray.medium} />
          </View>
        ) : null
      }
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    padding: 16,
    gap: 12,
    paddingBottom: 80,
  },
  emptyListContainer: {
    flexGrow: 1,
  },
  emptyContainer: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: 100,
  },
  loadingFooter: {
    paddingVertical: 20,
    alignItems: "center",
  },
});

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.gray.background,
    },
    iconContainer: {
      width: 80,
      height: 80,
      borderRadius: 16,
      backgroundColor: colors.gray.light,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 24,
    },
    title: {
      fontSize: 18,
      fontWeight: "600",
      color: colors.gray.dark,
      marginBottom: 8,
    },
    description: {
      fontSize: 16,
      color: colors.gray.medium,
      lineHeight: 22,
      textAlign: "center",
    },
    headerBanner: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      backgroundColor: colors.gray.light,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderRadius: 8,
      marginBottom: 12,
    },
    headerBannerText: {
      fontSize: 13,
      color: colors.gray.medium,
      flex: 1,
    },
  });
