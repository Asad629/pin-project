import { Feather } from "@expo/vector-icons";
import type { RecurringSeries } from "@pin/contracts/entities";
import { useNavigation, useRouter } from "expo-router";
import { useCallback, useEffect, useLayoutEffect } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { HeaderWithSearch, Spinner } from "shared/components";
import SeriesCard from "src/features/series/SeriesCard";
import usePaginatedSearch from "src/hooks/shared/usePaginatedSearch";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import { getRecurringSeries } from "src/services/series";

const ListSeparator = () => <View style={styles.separator} />;

export default function SearchSeries() {
  const Colors = useThemeColors();
  const navigation = useNavigation();
  const router = useRouter();
  const {
    searchQuery,
    setSearchQuery,
    searchResults,
    isLoading,
    hasQuery,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = usePaginatedSearch<RecurringSeries>({
    queryKeyPrefix: "series-search",
    searchFn: ({ query, limit, offset }) =>
      getRecurringSeries(undefined, query, limit, offset),
  });

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Series Search" });
  }, []);

  useLayoutEffect(() => {
    if (Platform.OS === "ios") {
      navigation.setOptions({
        headerSearchBarOptions: {
          placeholder: "Search series",
          onChangeText: (event: any) => setSearchQuery(event.nativeEvent.text),
          onCancelButtonPress: () => router.back(),
          hideNavigationBar: false,
          hideWhenScrolling: false,
        },
      });
    } else {
      navigation.setOptions({
        headerLeft: () => (
          <HeaderWithSearch
            title="Search Series"
            searchPlaceholder="Search series"
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
        ),
        headerTitle: () => null,
        headerStyle: { height: 100 },
      });
    }
  }, [navigation, setSearchQuery, searchQuery, router]);

  const handleSeriesPress = useCallback(
    (series: RecurringSeries) => {
      mixpanel.track("Series Search Result Selected", {
        seriesId: series.id,
        seriesTitle: series.title,
        searchQuery,
      });
      router.push(`/(protected)/series/${series.id}`);
    },
    [router, searchQuery],
  );

  return (
    <FlatList<RecurringSeries>
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      style={[styles.container, { backgroundColor: Colors.ui.background }]}
      contentContainerStyle={styles.listContainer}
      data={hasQuery ? searchResults : []}
      keyExtractor={(item) => item.id}
      onEndReached={() => {
        if (hasNextPage && !isFetchingNextPage) fetchNextPage();
      }}
      onEndReachedThreshold={0.5}
      ItemSeparatorComponent={ListSeparator}
      ListEmptyComponent={
        isLoading ? (
          <View style={styles.loadingContainer}>
            <Spinner />
          </View>
        ) : (
          <View style={styles.emptyContainer}>
            {hasQuery ? (
              <>
                <Feather
                  name="search"
                  size={48}
                  color={Colors.ui.textSecondary}
                />
                <Text style={[styles.emptyTitle, { color: Colors.ui.text }]}>
                  No results found
                </Text>
                <Text
                  style={[
                    styles.emptySubtitle,
                    { color: Colors.ui.textSecondary },
                  ]}
                >
                  No series found for &ldquo;{searchQuery}&rdquo;
                </Text>
              </>
            ) : (
              <>
                <Feather
                  name="search"
                  size={48}
                  color={Colors.ui.textSecondary}
                />
                <Text style={[styles.emptyTitle, { color: Colors.ui.text }]}>
                  Search Series
                </Text>
                <Text
                  style={[
                    styles.emptySubtitle,
                    { color: Colors.ui.textSecondary },
                  ]}
                >
                  Search by title, assignee, or department
                </Text>
              </>
            )}
          </View>
        )
      }
      ListFooterComponent={
        isFetchingNextPage ? (
          <View style={styles.loadingFooter}>
            <ActivityIndicator size="small" color={Colors.ui.textSecondary} />
          </View>
        ) : null
      }
      renderItem={({ item }) => (
        <SeriesCard series={item} onPress={() => handleSeriesPress(item)} />
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 120,
  },
  separator: {
    height: 8,
  },
  emptyContainer: {
    paddingTop: 100,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: "center",
  },
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  loadingFooter: {
    paddingVertical: 16,
    alignItems: "center",
  },
});
