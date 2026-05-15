import { useNavigation, useRouter } from "expo-router";
import { useCallback, useLayoutEffect, useState } from "react";
import { Platform, StyleSheet, Text, TouchableOpacity } from "react-native";
import { usePinGroups } from "src/hooks/pins";
import { useThemeColors } from "src/hooks/useThemeColors";
import GroupSelector from "src/shared/components/GroupSelector";
import {
  useNewSeriesActions,
  useNewSeriesState,
} from "src/stores/newSeriesStore";

export default function SeriesSelectGroupScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const Colors = useThemeColors();
  const state = useNewSeriesState();
  const actions = useNewSeriesActions();
  const { pinGroups } = usePinGroups();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(
    state.group?.id || null,
  );

  const hasChanged = selectedGroupId !== (state.group?.id || null);

  const handleSave = useCallback(() => {
    if (!hasChanged) {
      router.back();
      return;
    }

    if (selectedGroupId === null) {
      actions.setGroup(null);
    } else {
      const selectedGroup = pinGroups.find((g) => g.id === selectedGroupId);
      if (selectedGroup) {
        actions.setGroup(selectedGroup);
      }
    }
    router.back();
  }, [hasChanged, selectedGroupId, pinGroups, actions, router]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={handleSave} style={styles.headerButton}>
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
            {hasChanged ? "Save" : "Done"}
          </Text>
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
  }, [navigation, handleSave, hasChanged, Colors]);

  return (
    <GroupSelector
      currentGroupId={state.group?.id || null}
      selectedGroupId={selectedGroupId}
      onSelectionChange={setSelectedGroupId}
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
});
