import { Feather } from "@expo/vector-icons";
import type { RecurrenceFrequency } from "@pin/contracts/pins";
import { useSeriesList } from "hooks/series";
import { useCallback, useEffect, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import { Spinner } from "shared/components";
import { useThemeColors } from "src/hooks/useThemeColors";
import SeriesCard from "./SeriesCard";
import type { SeriesStatusFilter } from "./SeriesFiltersBottomSheet";

const ListSeparator = () => <View style={styles.separator} />;

interface AllSeriesTabProps {
  onSeriesPress: (recurrenceId: string) => void;
  statusFilter?: SeriesStatusFilter | null;
  frequencyFilter?: RecurrenceFrequency | null;
  departmentIds?: string[];
  onFilteredCountChange?: (count: number) => void;
  onFetchingChange?: (isFetching: boolean) => void;
}

export default function AllSeriesTab({
  onSeriesPress,
  statusFilter,
  frequencyFilter,
  departmentIds,
  onFilteredCountChange,
  onFetchingChange,
}: AllSeriesTabProps) {
  const Colors = useThemeColors();
  const hasAnyFilter =
    !!statusFilter ||
    !!frequencyFilter ||
    (departmentIds && departmentIds.length > 0);
  const {
    allSeries,
    totalCount,
    isLoading,
    isFetching,
    refresh,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useSeriesList(statusFilter, frequencyFilter, departmentIds);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    onFilteredCountChange?.(totalCount);
  }, [totalCount, onFilteredCountChange]);

  useEffect(() => {
    onFetchingChange?.(isFetching);
  }, [isFetching, onFetchingChange]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (isLoading) {
    return <Spinner />;
  }

  if (allSeries.length === 0 && !hasAnyFilter) {
    return (
      <View style={styles.emptyState}>
        <Feather name="repeat" size={40} color={Colors.ui.textSecondary} />
        <Text style={[styles.emptyTitle, { color: Colors.ui.text }]}>
          No recurring pins
        </Text>
        <Text
          style={[styles.emptySubtitle, { color: Colors.ui.textSecondary }]}
        >
          Create a recurring pin to get started
        </Text>
      </View>
    );
  }

  if (allSeries.length === 0 && hasAnyFilter) {
    return (
      <View style={styles.emptyState}>
        <Feather name="filter" size={40} color={Colors.ui.textSecondary} />
        <Text style={[styles.emptyTitle, { color: Colors.ui.text }]}>
          No matching series
        </Text>
        <Text
          style={[styles.emptySubtitle, { color: Colors.ui.textSecondary }]}
        >
          Try adjusting your filters
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={allSeries}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <SeriesCard series={item} onPress={() => onSeriesPress(item.id)} />
      )}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      contentContainerStyle={styles.listContent}
      ItemSeparatorComponent={ListSeparator}
      onEndReached={handleLoadMore}
      onEndReachedThreshold={0.5}
      ListFooterComponent={
        isFetchingNextPage ? (
          <View style={styles.footer}>
            <Spinner size="small" />
          </View>
        ) : null
      }
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 120,
  },
  separator: {
    height: 6,
  },
  footer: {
    paddingVertical: 16,
    alignItems: "center",
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "600",
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: "center",
  },
});
