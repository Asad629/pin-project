import { useActionSheet } from "@expo/react-native-action-sheet";
import { Feather } from "@expo/vector-icons";
import type { ChecklistItem } from "@pin/contracts/entities";
import { useRouter } from "expo-router";
import { useChecklist } from "hooks/pins";
import React, { useCallback } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { ConfirmationAlert } from "shared/components";
import UserAvatar from "shared/components/people/UserAvatar";
import Checkbox from "shared/components/ui/Checkbox";
import CollapsibleSection from "shared/components/ui/CollapsibleSection";
import Spinner from "shared/components/ui/Spinner";
import { formatHourAndMinute, formatMonthAndDay } from "shared/utils/dateUtils";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";

const formatCompletionTime = (dateString: string): string => {
  const datePart = formatMonthAndDay(dateString);
  const timePart = formatHourAndMinute(dateString);
  if (datePart && timePart) return `${datePart}, ${timePart}`;
  return datePart || timePart || "";
};

interface ChecklistSectionProps {
  pinId: string;
  checklistItems: ChecklistItem[];
  readonly?: boolean;
}

const ChecklistSection = ({
  pinId,
  checklistItems = [],
  readonly = false,
}: ChecklistSectionProps) => {
  const Colors = useThemeColors();
  const router = useRouter();
  const { showActionSheetWithOptions } = useActionSheet();
  const [loadingItemId, setLoadingItemId] = React.useState<string | null>(null);
  const { updateChecklistItem, deleteChecklistItem } = useChecklist(pinId);

  const completedCount = checklistItems.filter((item) => item.done).length;
  const totalCount = checklistItems.length;

  const handleToggleCheckbox = useCallback(
    async (item: ChecklistItem) => {
      if (readonly || loadingItemId === item.id) return;

      setLoadingItemId(item.id);
      try {
        await updateChecklistItem({
          id: item.id,
          data: { done: !item.done },
        });
        mixpanel.track("Checklist Item Toggled");
      } catch (error) {
        console.error("Failed to toggle checkbox:", error);
      } finally {
        setLoadingItemId(null);
      }
    },
    [updateChecklistItem, readonly, loadingItemId],
  );

  const handleEditPress = useCallback(() => {
    router.push(`/pins/${pinId}/edit-checklist`);
  }, [router, pinId]);

  const handleLongPress = useCallback(
    (item: ChecklistItem) => {
      if (readonly) return;

      const options = [
        "Create pin from checklist item",
        "Remove checklist item",
        "Cancel",
      ];
      const destructiveButtonIndex = 1;
      const cancelButtonIndex = 2;

      showActionSheetWithOptions(
        {
          options,
          cancelButtonIndex,
          destructiveButtonIndex,
          title: item.text,
        },
        (buttonIndex) => {
          if (buttonIndex === 0) {
            mixpanel.track("Create Pin from Checklist Item Initiated");
            router.push(
              `/pins/${pinId}/create-from-checklist?checklistItemId=${item.id}`,
            );
          } else if (buttonIndex === 1) {
            ConfirmationAlert.show({
              title: "Remove Checklist Item",
              message: "Are you sure you want to remove this checklist item?",
              confirmText: "Remove",
              onConfirm: async () => {
                try {
                  await deleteChecklistItem(item.id);
                  mixpanel.track("Checklist Item Removed");
                } catch (error) {
                  console.error("Failed to delete checklist item:", error);
                }
              },
              onCancel: () => {},
              destructive: true,
            });
          }
        },
      );
    },
    [readonly, showActionSheetWithOptions, deleteChecklistItem, router, pinId],
  );

  const renderChecklistItem = useCallback(
    (item: ChecklistItem) => {
      return (
        <Pressable
          key={item.id}
          style={[styles.checklistItem, { backgroundColor: Colors.ui.card }]}
          onLongPress={() => handleLongPress(item)}
          delayLongPress={500}
        >
          <Pressable
            onPress={() => handleToggleCheckbox(item)}
            disabled={readonly || loadingItemId === item.id}
            style={styles.checkboxContainer}
          >
            {loadingItemId === item.id ? (
              <Spinner
                size="small"
                color={Colors.ui.textMuted}
                noContainer={true}
              />
            ) : (
              <Checkbox
                checked={item.done}
                size={20}
                checkedColor={Colors.green.complete}
                uncheckedBorderColor={Colors.ui.border}
                checkColor="white"
                checkSize={14}
                checkboxStyle={{ borderRadius: 4 }}
              />
            )}
          </Pressable>

          <View style={styles.textContainer}>
            <Text
              style={[
                styles.checklistText,
                { color: Colors.ui.text },
                item.done && {
                  textDecorationLine: "line-through",
                  color: Colors.ui.textMuted,
                },
              ]}
            >
              {item.text}
            </Text>
            {item.done && item.modifier && (
              <View style={styles.completionMeta}>
                <UserAvatar
                  user={item.modifier}
                  size={14}
                  textStyle={{ fontSize: 6 }}
                />
                <Text
                  style={[
                    styles.completionMetaText,
                    { color: Colors.ui.textMuted },
                  ]}
                >
                  {item.modifier.firstName} {item.modifier.lastName}
                </Text>
                <Text
                  style={[
                    styles.completionMetaDot,
                    { color: Colors.ui.textMuted },
                  ]}
                >
                  {" · "}
                </Text>
                <Text
                  style={[
                    styles.completionMetaText,
                    { color: Colors.ui.textMuted },
                  ]}
                >
                  {formatCompletionTime(item.updatedAt)}
                </Text>
              </View>
            )}
          </View>
        </Pressable>
      );
    },
    [handleToggleCheckbox, handleLongPress, readonly, loadingItemId, Colors],
  );

  if (checklistItems.length === 0 && readonly) {
    return null;
  }

  const sectionTitle =
    totalCount > 0 ? `${completedCount}/${totalCount}` : undefined;

  const editButton =
    !readonly && checklistItems.length > 0 ? (
      <TouchableOpacity onPress={handleEditPress}>
        <Text style={[styles.editText, { color: Colors.blue.medium }]}>
          Edit
        </Text>
      </TouchableOpacity>
    ) : null;

  return (
    <CollapsibleSection
      title="Checklist"
      titleStyle={{ color: Colors.ui.textSecondary, fontWeight: "400" }}
      count={sectionTitle}
      actionButton={editButton}
      defaultCollapsed={checklistItems.length === 0}
    >
      <View style={styles.container}>
        {checklistItems.length === 0 ? (
          <TouchableOpacity onPress={handleEditPress} style={styles.emptyState}>
            <Feather name="plus" size={14} color={Colors.ui.textMuted} />
            <Text
              style={[styles.emptyStateText, { color: Colors.ui.textMuted }]}
            >
              Add checklist items
            </Text>
          </TouchableOpacity>
        ) : (
          checklistItems.map(renderChecklistItem)
        )}
      </View>
    </CollapsibleSection>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 0,
  },
  checklistItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 12,
    gap: 12,
    minHeight: 48,
  },
  checkboxContainer: {
    paddingTop: 2,
  },
  textContainer: {
    flex: 1,
  },
  checklistText: {
    fontSize: 14,
    lineHeight: 20,
  },
  completionMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  completionMetaText: {
    fontSize: 10,
  },
  completionMetaDot: {
    fontSize: 10,
  },
  editText: {
    fontWeight: "500",
    fontSize: 14,
  },
  emptyState: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 16,
  },
  emptyStateText: {
    fontSize: 14,
  },
});

export default ChecklistSection;
