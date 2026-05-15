import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import React, { useEffect, useLayoutEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { Spinner } from "shared/components";
import { toast } from "sonner-native";
import PinGroupForm from "src/features/pin-groups/components/PinGroupForm";
import { usePinGroup } from "src/hooks/pins";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";

export default function EditPinGroupScreen() {
  const Colors = useThemeColors();
  const router = useRouter();
  const navigation = useNavigation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { group, isLoading, updateGroup, isUpdating } = usePinGroup(id!);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (group && !isInitialized) {
      setTitle(group.title);
      setDescription(group.description || "");
      setIsInitialized(true);
    }
  }, [group, isInitialized]);

  const hasChanges =
    isInitialized && group
      ? title !== group.title || description !== (group.description || "")
      : false;

  const canSave = title.trim().length > 0 && hasChanges && !isUpdating;

  const handleSave = async () => {
    if (!title.trim() || !id) {
      toast.warning("Please enter a group title");
      return;
    }

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      await updateGroup({
        title: title.trim(),
        description: description.trim() || undefined,
      });

      mixpanel.track("Pin Group Updated", {
        groupId: id,
        hasDescription: !!description.trim(),
      });

      toast.success("Group updated successfully");
      router.back();
    } catch (error) {
      console.error("Failed to update pin group:", error);
    }
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={handleSave}
          disabled={!canSave}
          style={styles.headerButton}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.headerButtonText,
              { color: canSave ? Colors.blue.medium : Colors.ui.textSecondary },
            ]}
          >
            Save
          </Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation, canSave, title, description]);

  return (
    <>
      {(isUpdating || isLoading) && <Spinner overlay />}
      <PinGroupForm
        title={title}
        description={description}
        onTitleChange={setTitle}
        onDescriptionChange={setDescription}
      />
    </>
  );
}

const styles = StyleSheet.create({
  headerButton: {
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  headerButtonText: {
    fontSize: 17,
    fontWeight: "600",
  },
  headerButtonDisabled: {},
});
