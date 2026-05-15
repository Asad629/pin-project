import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { useCallback, useLayoutEffect, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";
import { toast } from "sonner-native";
import { usePinGroup, usePinGroups } from "src/hooks/pins";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import GroupSelector from "src/shared/components/GroupSelector";

export default function MovePinsToGroupScreen() {
  const Colors = useThemeColors();
  const router = useRouter();
  const navigation = useNavigation();
  const {
    pinIds: pinIdsParam,
    recurrenceIds: recurrenceIdsParam,
    selectionCount: selectionCountParam,
    sourceGroupId,
  } = useLocalSearchParams<{
    pinIds: string;
    recurrenceIds: string;
    selectionCount: string;
    sourceGroupId: string;
  }>();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [isMoving, setIsMoving] = useState(false);

  const pinIds = pinIdsParam?.split(",").filter(Boolean) ?? [];
  const recurrenceIds = recurrenceIdsParam?.split(",").filter(Boolean) ?? [];
  const selectionCount =
    parseInt(selectionCountParam || "0", 10) || pinIds.length;

  const {
    pinGroups,
    isLoading: isLoadingGroups,
    addPinsToGroup,
  } = usePinGroups();
  const { removePins } = usePinGroup(sourceGroupId ?? "");

  const hasSelection = selectedGroupId !== null;

  const handleMove = useCallback(async () => {
    if (!sourceGroupId || !selectedGroupId) return;

    const targetGroup = pinGroups.find((g) => g.id === selectedGroupId);
    if (!targetGroup) return;

    setIsMoving(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const addResult = await addPinsToGroup({
        groupId: selectedGroupId,
        pinIds,
        includeSeriesPins: true,
      });

      await removePins({ pinIds, recurrenceIds });

      mixpanel.track("Pins Moved Between Groups", {
        sourceGroupId,
        targetGroupId: selectedGroupId,
        selectionCount,
        movedCount: addResult.addedCount,
      });

      toast.success(`Moved to "${targetGroup.title}"`, {
        action: {
          label: "Open",
          onClick: () => router.push(`/(protected)/groups/${selectedGroupId}`),
        },
      });

      router.back();
    } catch (error) {
      console.error("Failed to move pins:", error);
      toast.error("Failed to move pins");
    } finally {
      setIsMoving(false);
    }
  }, [
    sourceGroupId,
    selectedGroupId,
    pinGroups,
    pinIds,
    recurrenceIds,
    selectionCount,
    addPinsToGroup,
    removePins,
    router,
  ]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={handleMove}
          disabled={!hasSelection || isMoving}
          style={styles.headerButton}
        >
          {isMoving ? (
            <ActivityIndicator size="small" color={Colors.blue.medium} />
          ) : (
            <Text
              style={[
                styles.headerButtonText,
                {
                  color: hasSelection
                    ? Colors.blue.medium
                    : Colors.ui.textSecondary,
                },
              ]}
            >
              Move
            </Text>
          )}
        </TouchableOpacity>
      ),
      ...(Platform.OS === "ios" && {
        headerSearchBarOptions: {
          placeholder: "Search groups...",
          onChangeText: (event: { nativeEvent: { text: string } }) =>
            setSearchQuery(event.nativeEvent.text),
          onCancelButtonPress: () => setSearchQuery(""),
          hideNavigationBar: false,
          hideWhenScrolling: false,
        },
      }),
    });
  }, [navigation, handleMove, hasSelection, isMoving]);

  return (
    <GroupSelector
      selectedGroupId={selectedGroupId}
      onSelectionChange={setSelectedGroupId}
      excludeGroupId={sourceGroupId}
      showRemoveOption={false}
      isLoading={isLoadingGroups}
      searchQuery={searchQuery}
    />
  );
}

const styles = StyleSheet.create({
  headerButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  headerButtonText: {
    fontSize: 17,
    fontWeight: "600",
  },
  headerButtonDisabled: {},
});
