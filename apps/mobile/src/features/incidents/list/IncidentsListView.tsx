import type { Incident } from "@pin/contracts/entities";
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
import { useIncidentFilters, useIncidentList } from "src/hooks/incidents";
import { useThemeColors } from "src/hooks/useThemeColors";
import {
  useIncidentFiltersActions,
  useIncidentHasActiveFilters,
} from "src/stores/incidentFiltersStore";

import EmptyIncidentsList from "./EmptyIncidentsList";
import IncidentCard from "./IncidentCard";

export default function IncidentsListView() {
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const router = useRouter();
  const Colors = useThemeColors();
  const hasActiveFilters = useIncidentHasActiveFilters();
  const { clearAllFilters } = useIncidentFiltersActions();

  const filters = useIncidentFilters();
  const {
    incidents,
    isLoading,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useIncidentList(filters);

  const onRefresh = useCallback(async (): Promise<void> => {
    try {
      setRefreshing(true);
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  const handleIncidentPress = useCallback(
    (incidentId: string): void => {
      router.push(`/(protected)/incidents/${incidentId}`);
    },
    [router],
  );

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const renderItem = useCallback(
    ({ item }: { item: Incident }) => (
      <IncidentCard
        title={item.title}
        caseId={item.caseId}
        createdAt={item.createdAt}
        status={item.status}
        incidentType={item.incidentType}
        incidentSubcategory={item.incidentSubcategory}
        assignee={item.assignee}
        locationName={item.location?.name}
        reportCount={item._count?.reports}
        onPress={() => handleIncidentPress(item.id)}
      />
    ),
    [handleIncidentPress],
  );

  const keyExtractor = useCallback((item: Incident) => item.id, []);

  const ListFooter = useMemo(() => {
    if (!isFetchingNextPage) return null;
    return (
      <View style={styles.loadingFooter}>
        <ActivityIndicator size="small" color={Colors.ui.textSecondary} />
      </View>
    );
  }, [isFetchingNextPage, Colors]);

  return (
    <View style={styles.container}>
      {isLoading && !refreshing && <Spinner overlay />}
      <FlatList<Incident>
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            progressViewOffset={15}
          />
        }
        contentContainerStyle={styles.listContainer}
        style={{ backgroundColor: Colors.ui.background }}
        data={incidents}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.5}
        ListFooterComponent={ListFooter}
        ListEmptyComponent={
          !isLoading ? (
            <EmptyIncidentsList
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
