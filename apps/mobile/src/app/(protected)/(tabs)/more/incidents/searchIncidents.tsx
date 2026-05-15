import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardController } from "react-native-keyboard-controller";

import { Ionicons } from "@expo/vector-icons";
import type { Incident } from "@pin/contracts/entities";
import * as Haptics from "expo-haptics";
import { Spinner } from "shared/components";
import IncidentCard from "src/features/incidents/list/IncidentCard";
import { useIncidentSearch } from "src/hooks/incidents";
import useSearchHeader from "src/hooks/shared/useSearchHeader";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import DateRangeFilterSection from "src/shared/components/Filters/DateRangeFilterSection";
import FiltersBottomSheetLayout from "src/shared/components/Filters/FiltersBottomSheetLayout";
import SearchEmptyState from "src/shared/components/SearchEmptyState";
import { Divider } from "src/shared/components/ui";
import { searchStyles } from "src/shared/styles/searchStyles";
import type { DateRangeFilter } from "src/stores/filtersStore";

const EMPTY_DATE_RANGE: DateRangeFilter = { from: null, to: null };

export default function SearchIncidentsScreen() {
  const router = useRouter();
  const ThemeColors = useThemeColors();

  const [bottomSheetVisible, setBottomSheetVisible] = useState(false);
  const [dateRange, setDateRange] = useState<DateRangeFilter>(EMPTY_DATE_RANGE);

  const hasDateFilter = !!dateRange.from || !!dateRange.to;

  const {
    searchQuery,
    setSearchQuery,
    searchResults,
    totalCount,
    isLoading: isSearchLoading,
    hasQuery,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useIncidentSearch(dateRange);

  const hasActiveSearch = hasQuery || hasDateFilter;

  const toggleBottomSheet = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (!bottomSheetVisible) {
      mixpanel.track("Incident Filters Opened", { view: "search" });
      KeyboardController.dismiss();
      setBottomSheetVisible(true);
    } else {
      setBottomSheetVisible(false);
    }
  }, [bottomSheetVisible]);

  const handleBottomSheetDismiss = useCallback(() => {
    setBottomSheetVisible(false);
  }, []);

  const filterButton = useCallback(
    () => (
      <View style={styles.headerRightContainer}>
        <TouchableOpacity
          style={styles.filtersButton}
          onPress={toggleBottomSheet}
          activeOpacity={0.7}
        >
          <Ionicons
            name="funnel-outline"
            size={22}
            color={ThemeColors.ui.text}
          />
          {hasDateFilter && (
            <View
              style={[
                styles.filterBadge,
                { backgroundColor: ThemeColors.blue.medium },
              ]}
            >
              <Text style={styles.filterBadgeText}>1</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    ),
    [toggleBottomSheet, hasDateFilter, ThemeColors],
  );

  useSearchHeader({
    placeholder: "Search incidents",
    title: "Search Incidents",
    searchQuery,
    setSearchQuery,
    headerRight: filterButton,
  });

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Incidents Search" });
  }, []);

  const handleIncidentPress = useCallback(
    (incidentId: string): void => {
      router.push(`/(protected)/incidents/${incidentId}`);
    },
    [router],
  );

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const isInitialFetch = isSearchLoading && searchResults.length === 0;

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
        onPress={() => handleIncidentPress(item.id)}
      />
    ),
    [handleIncidentPress],
  );

  const keyExtractor = useCallback((item: Incident) => item.id, []);

  return (
    <>
      <FlatList<Incident>
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{
          paddingHorizontal: 12,
          paddingTop: 12,
          paddingBottom: Platform.OS === "android" ? 180 : 80,
          gap: 8,
        }}
        style={{ backgroundColor: ThemeColors.ui.background }}
        data={hasActiveSearch ? searchResults : []}
        keyExtractor={keyExtractor}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={
          !isInitialFetch ? (
            <SearchEmptyState
              hasQuery={hasActiveSearch}
              searchQuery={hasQuery ? searchQuery : ""}
              entityName="incidents"
              searchHint={
                hasQuery
                  ? `No results for "${searchQuery}"`
                  : "Search by title, location, or case ID"
              }
            />
          ) : (
            <View style={searchStyles.loadingContainer}>
              <Spinner />
            </View>
          )
        }
        ListFooterComponent={
          isFetchingNextPage ? (
            <View style={searchStyles.loadingFooter}>
              <ActivityIndicator
                size="small"
                color={ThemeColors.ui.textSecondary}
              />
            </View>
          ) : null
        }
        renderItem={renderItem}
      />

      <FiltersBottomSheetLayout
        isVisible={bottomSheetVisible}
        onDismiss={handleBottomSheetDismiss}
        count={totalCount}
        label="incidents"
        hasActiveFilters={hasDateFilter}
        onClearAll={() => setDateRange(EMPTY_DATE_RANGE)}
        isLoadingCount={isSearchLoading}
      >
        <Divider />
        <View style={{ paddingVertical: 20 }}>
          <DateRangeFilterSection
            dateRange={dateRange}
            onDateRangeChange={setDateRange}
            onClearDateRange={() => setDateRange(EMPTY_DATE_RANGE)}
          />
        </View>
      </FiltersBottomSheetLayout>
    </>
  );
}

const styles = StyleSheet.create({
  headerRightContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  filtersButton: {
    justifyContent: "center",
    alignItems: "center",
    padding: 4,
  },
  filterBadge: {
    position: "absolute",
    top: 0,
    right: -4,
    borderRadius: 4,
    minWidth: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  filterBadgeText: {
    color: "white",
    fontSize: 11,
    fontWeight: "600",
  },
});
