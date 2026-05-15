import { useNavigation } from "expo-router";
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

interface ManageGroupFormProps {
  recurrenceId: string;
  currentGroupId: string | null;
  referencePinId: string;
  isLoading: boolean;
  onSaved: () => void;
}

export default function ManageGroupForm({
  recurrenceId,
  currentGroupId,
  referencePinId,
  isLoading,
  onSaved,
}: ManageGroupFormProps) {
  const Colors = useThemeColors();
  const navigation = useNavigation();
  const { setRecurrenceGroup } = usePinGroups();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const hasChanged = isInitialized && selectedGroupId !== currentGroupId;

  useLayoutEffect(() => {
    if (currentGroupId !== undefined && !isLoading && !isInitialized) {
      setSelectedGroupId(currentGroupId);
      setIsInitialized(true);
    }
  }, [currentGroupId, isLoading, isInitialized]);

  const handleSave = useCallback(async () => {
    if (!recurrenceId || !hasChanged) return;

    setIsSaving(true);
    try {
      await setRecurrenceGroup({
        recurrenceId,
        groupId: selectedGroupId,
        pinId: referencePinId,
      });

      mixpanel.track("Recurring Pin Action", {
        action: selectedGroupId === null ? "Group Removed" : "Group Updated",
        groupId: selectedGroupId,
      });

      const message =
        selectedGroupId === null
          ? "Removed from group for all instances"
          : "Group updated for all instances";
      toast.success(message);

      onSaved();
    } catch {
      toast.error("Failed to update group");
    } finally {
      setIsSaving(false);
    }
  }, [
    recurrenceId,
    hasChanged,
    selectedGroupId,
    referencePinId,
    setRecurrenceGroup,
    onSaved,
  ]);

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
                { color: Colors.blue.medium },
                !hasChanged && { color: Colors.ui.textSecondary },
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
      infoText="Changing the group will affect all existing instances and future instances in this series."
      isLoading={isLoading}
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
