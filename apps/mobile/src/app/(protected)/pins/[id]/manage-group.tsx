import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { usePinDetails } from "hooks";
import { useCallback, useLayoutEffect, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";
import { toast } from "sonner-native";
import { usePinGroups } from "src/hooks/pins";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import GroupSelector from "src/shared/components/GroupSelector";

export default function ManagePinGroupScreen() {
  const Colors = useThemeColors();
  const router = useRouter();
  const navigation = useNavigation();
  const { id: pinId } = useLocalSearchParams<{ id: string }>();
  const { pin: pinDetails, isLoading: isPinLoading } = usePinDetails(pinId);
  const { setPinGroup } = usePinGroups();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const currentGroupId = pinDetails?.pinGroup?.id || null;
  const hasChanged = isInitialized && selectedGroupId !== currentGroupId;

  // Initialize selection when pin details load
  useLayoutEffect(() => {
    if (pinDetails && !isInitialized) {
      setSelectedGroupId(pinDetails.pinGroup?.id || null);
      setIsInitialized(true);
    }
  }, [pinDetails, isInitialized]);

  const handleSave = useCallback(async () => {
    if (!pinId || !hasChanged) return;

    setIsSaving(true);
    try {
      await setPinGroup({ pinId, groupId: selectedGroupId, currentGroupId });

      if (selectedGroupId === null) {
        mixpanel.track("Pin Group Action", {
          action: "Removed from Group",
          pinId,
        });
        toast.success("Removed from group");
      } else {
        mixpanel.track("Pin Group Action", {
          action: "Added to Group",
          pinId,
          groupId: selectedGroupId,
        });
        toast.success("Added to group");
      }

      router.back();
    } catch (error) {
      console.error("Failed to update group:", error);
      toast.error("Failed to update group");
    } finally {
      setIsSaving(false);
    }
  }, [pinId, hasChanged, selectedGroupId, currentGroupId, setPinGroup, router]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={handleSave}
          disabled={!hasChanged || isSaving}
          style={styles.headerButton}
        >
          {isSaving ? (
            <ActivityIndicator size="small" color={Colors.blue.medium} />
          ) : (
            <Text
              style={[
                styles.headerButtonText,
                {
                  color: hasChanged
                    ? Colors.blue.medium
                    : Colors.ui.textSecondary,
                },
              ]}
            >
              Save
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
  }, [navigation, handleSave, hasChanged, isSaving]);

  return (
    <GroupSelector
      currentGroupId={currentGroupId}
      selectedGroupId={selectedGroupId}
      onSelectionChange={setSelectedGroupId}
      excludeGroupId={currentGroupId ?? undefined}
      isLoading={isPinLoading}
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
