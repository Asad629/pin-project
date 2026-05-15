import { Feather } from "@expo/vector-icons";
import type { Pin } from "@pin/contracts/entities";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import React, { useCallback, useLayoutEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Spinner } from "shared/components";
import { toast } from "sonner-native";
import { STATUS_OPTIONS_MAP } from "src/constants";
import PinGroupMenu from "src/features/pin-groups/components/PinGroupMenu";
import PinCard from "src/features/pins/list/PinCard";
import { usePinGroup } from "src/hooks/pins";
import { useIsDarkMode, useThemeColors } from "src/hooks/useThemeColors";
import { useLevels } from "src/stores/tenantStore";
import { formatLocationWithLevel } from "src/utils/levels";
import { getPinRecurrenceState } from "src/utils/pinHelpers";

export default function PinGroupDetailScreen() {
  const Colors = useThemeColors();
  const isDarkMode = useIsDarkMode();
  const router = useRouter();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const levels = useLevels();
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [isMultiSelectMode, setIsMultiSelectMode] = useState(false);
  const [selectedIdentifiers, setSelectedIdentifiers] = useState<Set<string>>(
    new Set(),
  );

  const {
    group,
    isLoading,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    removePins,
    isRemovingPins,
    deleteGroup,
    isDeleting,
  } = usePinGroup(id!);

  const handleEditPress = useCallback(() => {
    router.push(`/(protected)/groups/edit?id=${id}`);
  }, [router, id]);

  const handleDeleteGroup = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await deleteGroup();
      toast.success("Group deleted");
      router.back();
    } catch (error) {
      console.error("Failed to delete group:", error);
    }
  }, [deleteGroup, router]);

  const enterMultiSelectMode = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsMultiSelectMode(true);
    setSelectedIdentifiers(new Set());
  }, []);

  const exitMultiSelectMode = useCallback(() => {
    setIsMultiSelectMode(false);
    setSelectedIdentifiers(new Set());
  }, []);

  const getSelectionIdentifier = useCallback((pin: Pin): string => {
    return pin.recurrenceId || pin.id;
  }, []);

  const togglePinSelection = useCallback(
    (pin: Pin) => {
      const identifier = getSelectionIdentifier(pin);
      setSelectedIdentifiers((prev) => {
        const newSet = new Set(prev);
        if (newSet.has(identifier)) {
          newSet.delete(identifier);
        } else {
          newSet.add(identifier);
        }
        return newSet;
      });
    },
    [getSelectionIdentifier],
  );

  const handleLongPress = useCallback(
    (pin: Pin) => {
      if (!isMultiSelectMode) {
        enterMultiSelectMode();
        const identifier = getSelectionIdentifier(pin);
        setSelectedIdentifiers(new Set([identifier]));
      }
    },
    [isMultiSelectMode, enterMultiSelectMode, getSelectionIdentifier],
  );

  const handleRemoveFromGroup = useCallback(async () => {
    if (selectedIdentifiers.size === 0) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const pins = group?.pins || [];
    const pinIds: string[] = [];
    const recurrenceIds: string[] = [];

    selectedIdentifiers.forEach((identifier) => {
      const pin = pins.find(
        (p) => p.recurrenceId === identifier || p.id === identifier,
      );
      if (pin?.recurrenceId) {
        recurrenceIds.push(pin.recurrenceId);
      } else if (pin) {
        pinIds.push(pin.id);
      }
    });

    try {
      await removePins({ pinIds, recurrenceIds });
      exitMultiSelectMode();
      toast.success("Pins removed from group");
    } catch (error) {
      console.error("Failed to remove pins:", error);
    }
  }, [selectedIdentifiers, group?.pins, removePins, exitMultiSelectMode]);

  const handleMoveToGroup = useCallback(() => {
    if (selectedIdentifiers.size === 0 || !id) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const pins = group?.pins || [];
    const recurrenceToPin = new Map<string, string>();
    pins.forEach((p) => {
      if (p.recurrenceId && !recurrenceToPin.has(p.recurrenceId)) {
        recurrenceToPin.set(p.recurrenceId, p.id);
      }
    });

    const pinIds: string[] = [];
    const recurrenceIds: string[] = [];

    selectedIdentifiers.forEach((identifier) => {
      if (recurrenceToPin.has(identifier)) {
        recurrenceIds.push(identifier);
        pinIds.push(recurrenceToPin.get(identifier)!);
      } else {
        pinIds.push(identifier);
      }
    });

    exitMultiSelectMode();
    const params = new URLSearchParams();
    if (pinIds.length) params.set("pinIds", pinIds.join(","));
    if (recurrenceIds.length)
      params.set("recurrenceIds", recurrenceIds.join(","));
    params.set("selectionCount", String(selectedIdentifiers.size));
    params.set("sourceGroupId", id);
    router.push(`/(protected)/move-pins-to-group?${params.toString()}`);
  }, [selectedIdentifiers, group?.pins, id, router, exitMultiSelectMode]);

  const selectedCount = selectedIdentifiers.size;
  const hasSelection = selectedCount > 0;

  const SelectionHeader = useCallback(
    () => (
      <View
        style={[
          styles.selectionHeaderContainer,
          {
            paddingTop: insets.top + 8,
            backgroundColor: Colors.ui.background,
          },
        ]}
      >
        <View style={styles.selectionTopRow}>
          <TouchableOpacity
            onPress={exitMultiSelectMode}
            style={styles.cancelButton}
            activeOpacity={0.7}
          >
            <Text style={[styles.cancelText, { color: Colors.blue.medium }]}>
              Cancel
            </Text>
          </TouchableOpacity>
          <Text style={[styles.selectionCount, { color: Colors.ui.text }]}>
            {selectedCount}{" "}
            <Text
              style={[
                styles.selectionLabel,
                { color: Colors.ui.textSecondary },
              ]}
            >
              {selectedCount === 1 ? "item" : "items"}
            </Text>
          </Text>
        </View>
        <View style={styles.selectionActions}>
          <TouchableOpacity
            style={[
              styles.actionPill,
              { backgroundColor: Colors.red.light },
              !hasSelection && [
                styles.actionPillDisabled,
                { backgroundColor: Colors.ui.separator },
              ],
            ]}
            onPress={handleRemoveFromGroup}
            disabled={!hasSelection}
            activeOpacity={0.7}
          >
            <Feather
              name="x"
              size={16}
              color={hasSelection ? Colors.red.medium : Colors.ui.textSecondary}
            />
            <Text
              style={[
                styles.actionPillTextRed,
                { color: Colors.red.medium },
                !hasSelection && [
                  styles.actionPillTextDisabled,
                  { color: Colors.ui.textSecondary },
                ],
              ]}
            >
              Remove
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.actionPillPrimary,
              { backgroundColor: Colors.blue.medium },
              !hasSelection && [
                styles.actionPillPrimaryDisabled,
                { backgroundColor: Colors.ui.separator },
              ],
            ]}
            onPress={handleMoveToGroup}
            disabled={!hasSelection}
            activeOpacity={0.7}
          >
            <Feather
              name="arrow-right"
              size={16}
              color={hasSelection ? Colors.white : Colors.ui.textSecondary}
            />
            <Text
              style={[
                styles.actionPillPrimaryText,
                { color: Colors.white },
                !hasSelection && [
                  styles.actionPillTextDisabled,
                  { color: Colors.ui.textSecondary },
                ],
              ]}
            >
              Move
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    ),
    [
      selectedCount,
      hasSelection,
      exitMultiSelectMode,
      handleRemoveFromGroup,
      handleMoveToGroup,
      insets.top,
    ],
  );

  useLayoutEffect(() => {
    if (isMultiSelectMode) {
      navigation.setOptions({
        header: SelectionHeader,
        headerSearchBarOptions: undefined,
      });
    } else {
      navigation.setOptions({
        header: undefined,
        headerRight: () => (
          <PinGroupMenu
            trigger={
              <TouchableOpacity style={styles.menuButton} activeOpacity={0.7}>
                <Feather
                  name="more-horizontal"
                  size={22}
                  color={isDarkMode ? "#FFFFFF" : Colors.ui.textSecondary}
                />
              </TouchableOpacity>
            }
            onEdit={handleEditPress}
            onDelete={handleDeleteGroup}
            canDelete={(group?.totalPinCount ?? 0) === 0}
          />
        ),
        ...(Platform.OS === "ios" && {
          headerSearchBarOptions: {
            placeholder: "Search pins...",
            onChangeText: (event: { nativeEvent: { text: string } }) =>
              setSearchQuery(event.nativeEvent.text),
            onCancelButtonPress: () => setSearchQuery(""),
            hideNavigationBar: false,
            hideWhenScrolling: false,
          },
        }),
      });
    }
  }, [
    navigation,
    handleEditPress,
    handleDeleteGroup,
    isMultiSelectMode,
    SelectionHeader,
  ]);

  const isRestricted = (pin: Pin) => !!pin.restricted;

  const handlePinPress = useCallback(
    (pin: Pin) => {
      if (isRestricted(pin)) {
        Alert.alert(
          "Insufficient Access",
          "You do not have access to this pin.",
        );
        return;
      }
      if (isMultiSelectMode) {
        togglePinSelection(pin);
      } else {
        router.push(`/(protected)/pins/${pin.id}`);
      }
    },
    [router, isMultiSelectMode, togglePinSelection],
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const ListFooter = useMemo(() => {
    if (!isFetchingNextPage) return null;
    return (
      <View style={styles.loadingFooter}>
        <ActivityIndicator size="small" color={Colors.gray.medium} />
      </View>
    );
  }, [isFetchingNextPage]);

  const renderPinItem = useCallback(
    ({ item }: { item: Pin }) => {
      if (isRestricted(item)) {
        return (
          <View style={{ opacity: 0.4 }} pointerEvents="none">
            <PinCard
              isUser={false}
              department={item.department}
              title={item.title}
              createdAt={item.createdAt}
              urgent={false}
              resolved={false}
              isPrivate={false}
              locationName=""
              onPress={() => handlePinPress(item)}
              status={STATUS_OPTIONS_MAP[item.status]}
            />
          </View>
        );
      }

      const { isRecurring, isPaused } = getPinRecurrenceState(item);
      const identifier = item.recurrenceId || item.id;
      const isSelected = selectedIdentifiers.has(identifier);

      return (
        <PinCard
          isUser={!!item?.assignee}
          department={item.department}
          assignee={item.assignee}
          title={item.title}
          createdAt={item.createdAt}
          urgent={item.urgent}
          onPress={() => handlePinPress(item)}
          onLongPress={() => handleLongPress(item)}
          dueDateTime={item.dueDateTime}
          resolved={!!item.completion}
          completedAt={item.completion?.completedAt}
          isPrivate={item.isPrivate}
          locationName={formatLocationWithLevel(
            item.location?.name,
            item.levelId,
            levels,
          )}
          status={STATUS_OPTIONS_MAP[item.status]}
          equipmentName={item.equipment?.name}
          isRecurring={isRecurring}
          isPaused={isPaused}
          isCancelled={item.status === "CANCELLED"}
          isMultiSelectMode={isMultiSelectMode}
          isSelected={isSelected}
          onSelectToggle={() => togglePinSelection(item)}
          convertedToIncident={!!item.convertedToIncident}
        />
      );
    },
    [
      levels,
      handlePinPress,
      handleLongPress,
      isMultiSelectMode,
      selectedIdentifiers,
      togglePinSelection,
    ],
  );

  if (isLoading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color={Colors.blue.medium} />
      </View>
    );
  }

  if (!group) {
    return (
      <View style={[styles.container, styles.emptyContainer]}>
        <Feather
          name="alert-circle"
          size={48}
          color={Colors.ui.textSecondary}
        />
        <Text style={[styles.emptyTitle, { color: Colors.ui.text }]}>
          Group not found
        </Text>
      </View>
    );
  }

  const pins = group.pins || [];
  const filteredPins = searchQuery
    ? pins.filter((pin: Pin) =>
        pin.title.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : pins;

  const GroupInfoHeader = (
    <View style={[styles.groupHeader, { backgroundColor: Colors.ui.card }]}>
      <View
        style={[
          styles.groupIconContainer,
          { backgroundColor: Colors.blue.lightest },
        ]}
      >
        <Feather name="layers" size={28} color={Colors.blue.medium} />
        <View
          style={[styles.groupBadge, { backgroundColor: Colors.blue.medium }]}
        >
          <Text style={[styles.groupBadgeText, { color: Colors.white }]}>
            {group.totalPinCount ?? 0}
          </Text>
        </View>
      </View>
      <View style={styles.groupHeaderContent}>
        <Text style={[styles.groupTitle, { color: Colors.ui.text }]}>
          {group.title}
        </Text>
        {group.description && (
          <Text
            style={[
              styles.groupDescription,
              { color: Colors.ui.textSecondary },
            ]}
            numberOfLines={2}
          >
            {group.description}
          </Text>
        )}
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: Colors.ui.background }]}>
      {(isRemovingPins || isDeleting) && <Spinner overlay />}
      <FlatList
        data={filteredPins}
        keyExtractor={(item) => item.id}
        renderItem={renderPinItem}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        style={styles.list}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + 20 },
        ]}
        contentInsetAdjustmentBehavior="automatic"
        ListHeaderComponent={GroupInfoHeader}
        ListFooterComponent={ListFooter}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={
          <View style={styles.emptyPins}>
            <Feather name="layers" size={48} color={Colors.ui.textSecondary} />
            <Text style={[styles.emptyPinsTitle, { color: Colors.ui.text }]}>
              No pins in this group
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    flex: 1,
  },
  menuButton: {
    padding: 8,
  },
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContainer: {
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 16,
  },
  groupHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 16,
    marginBottom: 12,
  },
  groupIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  groupBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    borderRadius: 11,
    minWidth: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 6,
  },
  groupBadgeText: {
    fontSize: 13,
    fontWeight: "700",
  },
  groupHeaderContent: {
    flex: 1,
  },
  groupTitle: {
    fontSize: 20,
    fontWeight: "600",
  },
  groupDescription: {
    fontSize: 13,
    marginTop: 4,
  },
  listContent: {
    paddingHorizontal: 12,
  },
  separator: {
    height: 8,
  },
  emptyPins: {
    padding: 32,
    alignItems: "center",
  },
  emptyPinsTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 16,
  },
  loadingFooter: {
    paddingVertical: 16,
    alignItems: "center",
  },
  selectionHeaderContainer: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 12,
  },
  selectionTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cancelButton: {
    paddingVertical: 4,
  },
  cancelText: {
    fontSize: 17,
    fontWeight: "400",
  },
  selectionCount: {
    fontSize: 17,
    fontWeight: "600",
  },
  selectionLabel: {
    fontSize: 17,
    fontWeight: "400",
  },
  selectionActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  actionPill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  actionPillTextRed: {
    fontSize: 15,
    fontWeight: "600",
  },
  actionPillPrimary: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  actionPillPrimaryText: {
    fontSize: 15,
    fontWeight: "600",
  },
  actionPillDisabled: {},
  actionPillPrimaryDisabled: {},
  actionPillTextDisabled: {},
});
