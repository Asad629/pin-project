import { Ionicons } from "@expo/vector-icons";
import type {
  FeedItem,
  PinGroupListItem,
  PinListItem,
} from "@pin/contracts/entities";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { usePinSearch } from "hooks";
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
import { Spinner } from "shared/components";
import { STATUS_OPTIONS_MAP } from "src/constants";
import PinCard from "src/features/pins/list/PinCard";
import PinGroupCard from "src/features/pins/list/PinGroupCard";
import useSearchHeader from "src/hooks/shared/useSearchHeader";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import DateRangeFilterSection from "src/shared/components/Filters/DateRangeFilterSection";
import FiltersBottomSheetLayout from "src/shared/components/Filters/FiltersBottomSheetLayout";
import SearchEmptyState from "src/shared/components/SearchEmptyState";
import { Divider } from "src/shared/components/ui";
import { searchStyles } from "src/shared/styles/searchStyles";
import type { DateRangeFilter } from "src/stores/filtersStore";
import { useLevels } from "src/stores/tenantStore";
import { formatLocationWithLevel } from "src/utils/levels";
import { getPinRecurrenceState } from "src/utils/pinHelpers";

const EMPTY_DATE_RANGE: DateRangeFilter = { from: null, to: null };

export default function SearchPinsScreen() {
  const Colors = useThemeColors();
  const router = useRouter();
  const levels = useLevels();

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
  } = usePinSearch(dateRange);

  const hasActiveSearch = hasQuery || hasDateFilter;

  const toggleBottomSheet = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (!bottomSheetVisible) {
      mixpanel.track("Filters Opened", { view: "search" });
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
            color={Colors.ui.textSecondary}
          />
          {hasDateFilter && (
            <View
              style={[
                styles.filterBadge,
                { backgroundColor: Colors.blue.medium },
              ]}
            >
              <Text style={[styles.filterBadgeText, { color: Colors.white }]}>
                1
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    ),
    [toggleBottomSheet, hasDateFilter, Colors],
  );

  useSearchHeader({
    placeholder: "Search pins",
    title: "Search Pins",
    searchQuery,
    setSearchQuery,
    headerRight: filterButton,
  });

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Pins Search" });
  }, []);

  const handlePinPress = (pin: PinListItem): void => {
    router.push(`/(protected)/pins/${pin.id}`);
  };

  const handleGroupPress = (group: PinGroupListItem): void => {
    router.push(`/(protected)/groups/${group.id}` as any);
  };

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const isInitialFetch = isSearchLoading && searchResults.length === 0;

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
    [levels],
  );

  const keyExtractor = useCallback(
    (item: FeedItem) => `${item.itemType}-${item.id}`,
    [],
  );

  return (
    <>
      <FlatList<FeedItem>
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{
          paddingHorizontal: 12,
          paddingTop: 12,
          paddingBottom: Platform.OS === "android" ? 180 : 80,
          gap: 8,
        }}
        style={{ backgroundColor: Colors.ui.background }}
        data={hasActiveSearch ? (searchResults as FeedItem[]) : []}
        keyExtractor={keyExtractor}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={
          !isInitialFetch ? (
            <SearchEmptyState
              hasQuery={hasActiveSearch}
              searchQuery={hasQuery ? searchQuery : ""}
              entityName="pins"
              searchHint={
                hasQuery
                  ? `No results for "${searchQuery}"`
                  : "Search by title, location, department or assignee"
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
              <ActivityIndicator size="small" color={Colors.ui.textSecondary} />
            </View>
          ) : null
        }
        renderItem={renderItem}
      />

      <FiltersBottomSheetLayout
        isVisible={bottomSheetVisible}
        onDismiss={handleBottomSheetDismiss}
        count={totalCount}
        label="pins"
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
    fontSize: 11,
    fontWeight: "600",
  },
});
