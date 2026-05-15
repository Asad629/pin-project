import { Feather, MaterialIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Stack, useLocalSearchParams, useNavigation } from "expo-router";
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import DraggableFlatList, {
  OpacityDecorator,
  RenderItemParams,
} from "react-native-draggable-flatlist";

import { usePinDetails } from "hooks";
import { useChecklist } from "hooks/pins";
import { discardAlert } from "shared/components";
import {
  RecurringScopeModal,
  UpdateScope,
  formatInstanceDate,
  getEditScopeOptions,
} from "shared/components/modals";
import Spinner from "shared/components/ui/Spinner";
import SwipeableRow from "shared/components/ui/SwipeableRow";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";

interface LocalChecklistItem {
  id: string;
  text: string;
  done: boolean;
  position: number;
  isNew?: boolean;
}

const EditChecklistScreen = () => {
  const themeColors = useThemeColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();
  const { pin: pinDetails, isLoading } = usePinDetails(id);
  const { bulkUpdateChecklist } = useChecklist(id);

  const [newItemText, setNewItemText] = useState("");
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [showRecurringModal, setShowRecurringModal] = useState(false);

  const [items, setItems] = useState<LocalChecklistItem[]>([]);
  const [originalItems, setOriginalItems] = useState<LocalChecklistItem[]>([]);
  const savedRef = useRef(false);
  const newItemCounter = useRef(0);

  const isChildRecurringPin = !!pinDetails?.recurrenceId;

  useEffect(() => {
    if (pinDetails?.checklistItems) {
      const sortedItems = [...pinDetails.checklistItems]
        .sort((a, b) => a.position - b.position)
        .map((item) => ({
          id: item.id,
          text: item.text,
          done: item.done,
          position: item.position,
          isNew: false,
        }));
      setItems(sortedItems);
      setOriginalItems(sortedItems);
    }
  }, [pinDetails?.checklistItems]);

  const handleDragEnd = useCallback(
    ({ data }: { data: LocalChecklistItem[] }) => {
      setItems(data.map((item, index) => ({ ...item, position: index })));
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    },
    [],
  );

  const handleAddItem = useCallback(() => {
    const textToAdd = newItemText.trim();
    if (!textToAdd) return;

    newItemCounter.current += 1;
    const newItem: LocalChecklistItem = {
      id: `new-${newItemCounter.current}-${Date.now()}`,
      text: textToAdd,
      done: false,
      position: itemsRef.current.length,
      isNew: true,
    };

    setItems((prev) => [...prev, newItem]);
    setNewItemText("");
  }, [newItemText]);

  const handleStartEdit = useCallback((item: LocalChecklistItem) => {
    setEditingItemId(item.id);
    setEditingText(item.text);
  }, []);

  const handleSaveEdit = useCallback(() => {
    if (!editingItemId || !editingText.trim()) return;

    setItems((prev) =>
      prev.map((item) =>
        item.id === editingItemId
          ? { ...item, text: editingText.trim() }
          : item,
      ),
    );
    setEditingItemId(null);
    setEditingText("");
  }, [editingItemId, editingText]);

  const handleCancelEdit = useCallback(() => {
    setEditingItemId(null);
    setEditingText("");
  }, []);

  const handleDeleteItem = useCallback((itemId: string) => {
    setItems((prev) => prev.filter((item) => item.id !== itemId));
  }, []);

  const itemsRef = useRef<LocalChecklistItem[]>([]);
  const originalItemsRef = useRef<LocalChecklistItem[]>([]);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    originalItemsRef.current = originalItems;
  }, [originalItems]);

  const hasChangesRef = useCallback(() => {
    const currentItems = itemsRef.current;
    const origItems = originalItemsRef.current;

    if (currentItems.length !== origItems.length) return true;

    for (let i = 0; i < currentItems.length; i++) {
      const current = currentItems[i];
      const original = origItems[i];

      if (current.isNew) return true;
      if (!original) return true;
      if (current.text !== original.text) return true;
      if (current.id !== original.id) return true;
    }

    return false;
  }, []);

  const performSave = useCallback(
    async (scope?: UpdateScope) => {
      if (!pinDetails?.id) return;

      setIsSaving(true);
      try {
        const currentItems = itemsRef.current;
        const origItems = originalItemsRef.current;
        const origMap = new Map(origItems.map((item) => [item.id, item]));
        const currentIds = new Set(currentItems.map((item) => item.id));

        const toDelete = origItems
          .filter((item) => !currentIds.has(item.id))
          .map((item) => item.id);

        const toCreate = currentItems
          .filter((item) => item.isNew)
          .map((item) => ({ text: item.text, position: item.position }));

        const toUpdate = currentItems
          .filter((item) => {
            if (item.isNew) return false;
            const orig = origMap.get(item.id);
            if (!orig) return false;
            return item.text !== orig.text || item.position !== orig.position;
          })
          .map((item) => {
            const orig = origMap.get(item.id)!;
            const entry: { id: string; text?: string; position?: number } = {
              id: item.id,
            };
            if (item.text !== orig.text) entry.text = item.text;
            if (item.position !== orig.position) entry.position = item.position;
            return entry;
          });

        await bulkUpdateChecklist({
          create: toCreate,
          update: toUpdate,
          delete: toDelete,
          updateScope: scope,
        });

        if (isChildRecurringPin && scope) {
          mixpanel.track("Recurring Pin Checklist Edited", {
            scope,
            itemCount: currentItems.length,
          });
        } else {
          mixpanel.track("Checklist Edited", {
            itemCount: currentItems.length,
          });
        }

        savedRef.current = true;
        navigation.goBack();
      } catch (error) {
        console.error("Failed to save checklist:", error);
      } finally {
        setIsSaving(false);
      }
    },
    [pinDetails?.id, isChildRecurringPin, navigation, bulkUpdateChecklist],
  );

  const handleSave = useCallback(() => {
    if (!pinDetails?.id || !hasChangesRef()) {
      navigation.goBack();
      return;
    }

    if (isChildRecurringPin) {
      setShowRecurringModal(true);
    } else {
      performSave();
    }
  }, [
    pinDetails?.id,
    isChildRecurringPin,
    hasChangesRef,
    performSave,
    navigation,
  ]);

  const handleRecurringModalConfirm = async (scope: UpdateScope) => {
    setShowRecurringModal(false);
    await performSave(scope);
  };

  const handleRecurringModalCancel = () => {
    setShowRecurringModal(false);
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={handleSave}
          disabled={isSaving}
          style={styles.headerButton}
        >
          {isSaving ? (
            <Spinner noContainer size="small" color={themeColors.blue.medium} />
          ) : (
            <Text
              style={[
                styles.headerButtonText,
                {
                  color: hasChangesRef()
                    ? themeColors.blue.medium
                    : themeColors.ui.textSecondary,
                },
              ]}
            >
              Save
            </Text>
          )}
        </TouchableOpacity>
      ),
    });
  }, [navigation, isSaving, hasChangesRef, handleSave, items, originalItems]);

  useEffect(() => {
    const unsubscribe = navigation.addListener("beforeRemove", (e: any) => {
      if (!hasChangesRef() || savedRef.current) return;

      e.preventDefault();
      discardAlert(() => navigation.dispatch(e.data.action));
    });

    return unsubscribe;
  }, [navigation, hasChangesRef]);

  const keyExtractor = useCallback(
    (item: any, index: number) => `${item.id}-${index}`,
    [],
  );

  const renderChecklistItem = ({
    item,
    drag,
    isActive,
  }: RenderItemParams<LocalChecklistItem>) => {
    const isEditing = editingItemId === item.id;
    const displayText = isEditing ? editingText : item.text;

    return (
      <OpacityDecorator>
        <SwipeableRow
          onDelete={() => handleDeleteItem(item.id)}
          canDelete={!isEditing}
        >
          <TouchableOpacity
            onLongPress={drag}
            disabled={isActive || isEditing}
            style={[
              styles.checklistItem,
              { backgroundColor: themeColors.ui.card },
              isActive && styles.draggingItem,
            ]}
          >
            <View style={styles.dragHandle}>
              <MaterialIcons
                name="drag-indicator"
                size={18}
                color={themeColors.ui.textSecondary}
              />
            </View>

            <View style={styles.itemContent}>
              <TextInput
                style={[
                  styles.checklistText,
                  { color: themeColors.ui.text },
                  item.done &&
                    !isEditing && [
                      styles.checklistTextCompleted,
                      { color: themeColors.ui.textSecondary },
                    ],
                ]}
                value={displayText}
                onChangeText={isEditing ? setEditingText : undefined}
                editable={isEditing}
                scrollEnabled={false}
                multiline
                autoFocus={isEditing}
                onPressIn={!isEditing ? () => handleStartEdit(item) : undefined}
              />

              <View style={styles.itemActions}>
                {isEditing ? (
                  <>
                    <TouchableOpacity
                      onPress={handleSaveEdit}
                      style={styles.actionButton}
                    >
                      <Feather
                        name="check"
                        size={16}
                        color={themeColors.green.medium}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={handleCancelEdit}
                      style={styles.actionButton}
                    >
                      <Feather
                        name="x"
                        size={16}
                        color={themeColors.ui.textSecondary}
                      />
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    <View style={styles.actionButton} />
                    <TouchableOpacity
                      onPress={() => handleDeleteItem(item.id)}
                      style={styles.actionButton}
                    >
                      <Feather
                        name="trash-2"
                        size={16}
                        color={themeColors.red.notification}
                      />
                    </TouchableOpacity>
                  </>
                )}
              </View>
            </View>
          </TouchableOpacity>
        </SwipeableRow>
      </OpacityDecorator>
    );
  };

  if (isLoading) {
    return <Spinner />;
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTitle: "Edit Checklist",
          headerShadowVisible: false,
          headerTintColor: themeColors.ui.text,
          headerTitleStyle: {
            color: themeColors.ui.text,
          },
          headerStyle: {
            backgroundColor: themeColors.ui.background,
          },
        }}
      />
      <KeyboardAvoidingView
        style={[
          styles.container,
          { backgroundColor: themeColors.ui.background },
        ]}
        behavior="padding"
        keyboardVerticalOffset={Platform.OS === "ios" ? 120 : 80}
      >
        <View style={{ flex: 1 }}>
          <DraggableFlatList
            data={items}
            onDragEnd={handleDragEnd}
            keyExtractor={keyExtractor}
            renderItem={renderChecklistItem}
            onDragBegin={() =>
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
            }
            onPlaceholderIndexChange={() =>
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
            }
            activationDistance={10}
            contentContainerStyle={{ paddingBottom: 100 }}
            keyboardShouldPersistTaps="handled"
            ListFooterComponent={
              <View
                style={[
                  styles.addItemRow,
                  { backgroundColor: themeColors.ui.card },
                ]}
              >
                <View style={styles.addIconContainer}>
                  <Feather
                    name="plus"
                    size={18}
                    color={themeColors.ui.textSecondary}
                  />
                </View>
                <TextInput
                  style={[styles.addItemInput, { color: themeColors.ui.text }]}
                  value={newItemText}
                  onChangeText={setNewItemText}
                  placeholder="Add item..."
                  placeholderTextColor={themeColors.ui.textMuted}
                  returnKeyType="done"
                  blurOnSubmit={false}
                  onSubmitEditing={handleAddItem}
                />
              </View>
            }
          />
        </View>
      </KeyboardAvoidingView>

      {isChildRecurringPin && (
        <RecurringScopeModal
          visible={showRecurringModal}
          onCancel={handleRecurringModalCancel}
          onConfirm={handleRecurringModalConfirm}
          title="Edit Recurring Pin"
          subtitle="Choose which instances to edit"
          contextTitle="Editing checklist"
          contextDescription="Checklist item additions, edits, removals, and order changes will apply to the selected scope."
          options={getEditScopeOptions(
            formatInstanceDate(
              pinDetails?.dueDateTime ||
                pinDetails?.recurrence?.nextOccurrence ||
                pinDetails?.createdAt,
            ),
          )}
          infoText="Past instances will not be affected by your changes"
          confirmButtonText="Update"
        />
      )}
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  checklistItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 1,
    gap: 12,
    minHeight: 48,
  },
  dragHandle: {
    paddingRight: 8,
    justifyContent: "center",
  },
  draggingItem: {
    opacity: 0.8,
    transform: [{ scale: 1.02 }],
  },
  itemContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  checklistText: {
    padding: 0,
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  checklistTextCompleted: {
    textDecorationLine: "line-through",
  },
  itemActions: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  actionButton: {
    padding: 4,
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  addItemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 12,
    minHeight: 48,
  },
  addIconContainer: {
    paddingRight: 8,
    justifyContent: "center",
  },
  addItemInput: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    padding: 0,
  },
  headerButton: {
    paddingHorizontal: 4,
    paddingVertical: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  headerButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});

export default EditChecklistScreen;
