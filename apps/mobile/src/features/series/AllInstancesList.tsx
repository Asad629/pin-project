import type { ReactNode } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import useSeriesInstances from "src/hooks/series/useSeriesInstances";
import { useThemeColors } from "src/hooks/useThemeColors";
import {
  FilterTabs,
  InfoBox,
  InstanceCard,
  ProjectedInstanceCard,
} from "src/shared/components/series";
import { getFrequencyFlags } from "src/shared/recurringPins";

interface AllInstancesListProps {
  recurrenceId: string;
  frequency: string;
  onInstancePress: (pinId: string) => void;
  currentPinId?: string;
  headerContent?: ReactNode;
}

export default function AllInstancesList({
  recurrenceId,
  frequency,
  onInstancePress,
  currentPinId,
  headerContent,
}: AllInstancesListProps) {
  const Colors = useThemeColors();
  const {
    listLoading,
    isFetchingNextPage,
    data,
    selectedFilter,
    setSelectedFilter,
    occurrences,
    projections,
    hasMore,
    loadMore,
  } = useSeriesInstances(recurrenceId);

  const frequencyFlags = getFrequencyFlags(frequency);

  const isScheduled = selectedFilter === "scheduled";
  const items = isScheduled ? projections : occurrences;
  const hasInstances = items.length > 0;

  const renderHeader = () => (
    <View>
      {headerContent}
      <FilterTabs
        selectedFilter={selectedFilter}
        onFilterChange={setSelectedFilter}
        activeCount={data?.counts?.active || 0}
        overdueCount={data?.counts?.overdue || 0}
        completedCount={data?.counts?.completed || 0}
        cancelledCount={data?.counts?.cancelled || 0}
      />
      <InfoBox filter={selectedFilter} />
    </View>
  );

  const renderEmpty = () => {
    if (listLoading) {
      return (
        <View style={styles.listLoadingContainer}>
          <ActivityIndicator size="large" color={Colors.blue.medium} />
        </View>
      );
    }
    return (
      <View style={styles.emptyStateContainer}>
        <Text
          style={[styles.emptyStateText, { color: Colors.ui.textSecondary }]}
        >
          No {selectedFilter} instances
        </Text>
      </View>
    );
  };

  const renderFooter = () => {
    if (!isFetchingNextPage) return <View style={{ height: 40 }} />;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={Colors.blue.medium} />
      </View>
    );
  };

  if (isScheduled) {
    return (
      <FlatList
        style={[styles.content, { backgroundColor: Colors.ui.background }]}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        data={hasInstances ? projections : []}
        keyExtractor={(item, index) => `projected-${item.date}-${index}`}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        renderItem={({ item: proj }) => (
          <View style={styles.instancesList}>
            <ProjectedInstanceCard
              projection={{
                date: new Date(proj.date),
                dueDate: new Date(proj.dueDate),
              }}
              hideTime={frequencyFlags.usesDaysToComplete}
              isHourly={frequencyFlags.isHourly}
            />
          </View>
        )}
        onEndReached={() => {
          if (hasMore) loadMore();
        }}
        onEndReachedThreshold={0.3}
      />
    );
  }

  return (
    <FlatList
      style={[styles.content, { backgroundColor: Colors.ui.background }]}
      contentInsetAdjustmentBehavior="automatic"
      showsVerticalScrollIndicator={false}
      data={hasInstances ? occurrences : []}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={renderHeader}
      ListEmptyComponent={renderEmpty}
      ListFooterComponent={renderFooter}
      renderItem={({ item: occ }) => (
        <View style={styles.instancesList}>
          <InstanceCard
            occurrence={occ}
            onPress={onInstancePress}
            isCurrentPin={occ.id === currentPinId}
            hideTime={frequencyFlags.usesDaysToComplete}
            isHourly={frequencyFlags.isHourly}
          />
        </View>
      )}
      onEndReached={() => {
        if (hasMore) loadMore();
      }}
      onEndReachedThreshold={0.3}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  listLoadingContainer: {
    paddingVertical: 60,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyStateContainer: {
    paddingVertical: 40,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  emptyStateText: {
    fontSize: 15,
  },
  instancesList: {
    paddingHorizontal: 16,
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: "center",
  },
});
