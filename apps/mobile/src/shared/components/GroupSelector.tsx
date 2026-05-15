import { Feather } from "@expo/vector-icons";
import type { PinGroup } from "@pin/contracts/entities";
import * as Haptics from "expo-haptics";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  ListRenderItem,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { toast } from "sonner-native";
import { usePinGroups } from "src/hooks/pins";
import useDebounce from "src/hooks/shared/useDebounce";
import { useThemeColors } from "src/hooks/useThemeColors";
import { createPinGroup } from "src/services/pinGroups";

interface GroupSelectorProps {
  currentGroupId?: string | null;
  selectedGroupId: string | null;
  onSelectionChange: (groupId: string | null) => void;
  isLoading?: boolean;
  infoText?: string;
  searchQuery?: string;
  excludeGroupId?: string;
  showRemoveOption?: boolean;
}

export default function GroupSelector({
  currentGroupId = null,
  selectedGroupId,
  onSelectionChange,
  isLoading: externalLoading = false,
  infoText,
  searchQuery = "",
  excludeGroupId,
  showRemoveOption = true,
}: GroupSelectorProps) {
  const Colors = useThemeColors();
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const {
    pinGroups,
    isLoading: isGroupsLoading,
    refetch: refetchGroups,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = usePinGroups({ search: debouncedSearchQuery || undefined });
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newGroupTitle, setNewGroupTitle] = useState("");
  const [newGroupDescription, setNewGroupDescription] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetchGroups();
    setRefreshing(false);
  }, [refetchGroups]);

  const filteredGroups = useMemo(() => {
    return pinGroups.filter((g) => {
      if (excludeGroupId && g.id === excludeGroupId) return false;
      return true;
    });
  }, [pinGroups, excludeGroupId]);

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleCreateGroup = async () => {
    if (!newGroupTitle.trim()) {
      toast.warning("Please enter a group title");
      return;
    }

    setIsCreating(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const newGroup = await createPinGroup({
        title: newGroupTitle.trim(),
        description: newGroupDescription.trim() || undefined,
      });

      await refetchGroups();
      onSelectionChange(newGroup.id);
      setShowCreateForm(false);
      setNewGroupTitle("");
      setNewGroupDescription("");

      toast.success(`Group "${newGroup.title}" created`);
    } catch (error) {
      console.error("Failed to create group:", error);
      toast.error("Failed to create group");
    } finally {
      setIsCreating(false);
    }
  };

  const renderGroupOption: ListRenderItem<PinGroup> = useCallback(
    ({ item: group }) => {
      const isSelected = selectedGroupId === group.id;

      return (
        <TouchableOpacity
          style={[
            styles.groupOption,
            { backgroundColor: Colors.ui.card },
            isSelected && { borderColor: Colors.blue.medium },
          ]}
          onPress={() => onSelectionChange(group.id)}
        >
          <View style={styles.groupOptionContent}>
            <View
              style={[
                styles.iconContainer,
                {
                  backgroundColor: Colors.iconBg.blue,
                  borderColor: Colors.blue.medium,
                },
              ]}
            >
              <Feather name="layers" size={16} color={Colors.blue.medium} />
            </View>
            <View style={styles.groupInfo}>
              <Text style={[styles.groupTitle, { color: Colors.ui.text }]}>
                {group.title}
              </Text>
              {group.pinCount !== undefined && (
                <Text
                  style={[
                    styles.groupCount,
                    { color: Colors.ui.textSecondary },
                  ]}
                >
                  {group.pinCount} {group.pinCount === 1 ? "pin" : "pins"}
                </Text>
              )}
            </View>
          </View>
          <View style={styles.checkContainer}>
            {isSelected && (
              <Feather name="check" size={20} color={Colors.blue.medium} />
            )}
          </View>
        </TouchableOpacity>
      );
    },
    [selectedGroupId, onSelectionChange, Colors],
  );

  const keyExtractor = useCallback((group: PinGroup) => group.id, []);

  const ListHeaderComponent = useMemo(
    () => (
      <View>
        {infoText && (
          <View
            style={[styles.infoBox, { backgroundColor: Colors.blue.lightest }]}
          >
            <Feather name="info" size={16} color={Colors.blue.medium} />
            <Text style={[styles.infoText, { color: Colors.blue.medium }]}>
              {infoText}
            </Text>
          </View>
        )}

        {!searchQuery && !showCreateForm && (
          <TouchableOpacity
            style={[
              styles.createButton,
              { backgroundColor: Colors.iconBg.blue },
            ]}
            onPress={() => setShowCreateForm(true)}
          >
            <Feather name="plus" size={18} color={Colors.blue.medium} />
            <Text
              style={[styles.createButtonText, { color: Colors.blue.medium }]}
            >
              Create New Group
            </Text>
          </TouchableOpacity>
        )}

        {!searchQuery && showCreateForm && (
          <View
            style={[styles.createForm, { backgroundColor: Colors.ui.card }]}
          >
            <Text style={[styles.createFormTitle, { color: Colors.ui.text }]}>
              New Group
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: Colors.ui.background,
                  color: Colors.ui.text,
                },
              ]}
              placeholder="Group title"
              placeholderTextColor={Colors.ui.textSecondary}
              value={newGroupTitle}
              onChangeText={setNewGroupTitle}
              autoFocus
              maxLength={100}
            />
            <TextInput
              style={[
                styles.input,
                styles.textArea,
                {
                  backgroundColor: Colors.ui.background,
                  color: Colors.ui.text,
                },
              ]}
              placeholder="Description (optional)"
              placeholderTextColor={Colors.ui.textSecondary}
              value={newGroupDescription}
              onChangeText={setNewGroupDescription}
              multiline
              numberOfLines={2}
              textAlignVertical="top"
              maxLength={500}
            />
            <View style={styles.createFormButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setShowCreateForm(false);
                  setNewGroupTitle("");
                  setNewGroupDescription("");
                }}
              >
                <Text
                  style={[
                    styles.cancelButtonText,
                    { color: Colors.ui.textSecondary },
                  ]}
                >
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.createGroupButton,
                  { backgroundColor: Colors.blue.medium },
                  (!newGroupTitle.trim() || isCreating) && {
                    backgroundColor: Colors.ui.separator,
                    opacity: 0.6,
                  },
                ]}
                onPress={handleCreateGroup}
                disabled={!newGroupTitle.trim() || isCreating}
              >
                {isCreating ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.createGroupButtonText}>Create</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {showRemoveOption && currentGroupId && (
          <>
            <TouchableOpacity
              style={[
                styles.removeOption,
                { backgroundColor: Colors.ui.card },
                selectedGroupId === null && { borderColor: Colors.red.medium },
              ]}
              onPress={() => onSelectionChange(null)}
            >
              <View style={styles.groupOptionContent}>
                <View
                  style={[
                    styles.iconContainer,
                    {
                      backgroundColor: Colors.iconBg.red,
                      borderColor: Colors.red.medium,
                    },
                  ]}
                >
                  <Feather name="x" size={16} color={Colors.red.medium} />
                </View>
                <View style={styles.groupInfo}>
                  <Text
                    style={[styles.removeTitle, { color: Colors.red.medium }]}
                  >
                    Remove from Group
                  </Text>
                  <Text
                    style={[
                      styles.removeSubtitle,
                      { color: Colors.ui.textSecondary },
                    ]}
                  >
                    Pin will no longer be grouped
                  </Text>
                </View>
              </View>
              <View style={styles.checkContainer}>
                {selectedGroupId === null && (
                  <Feather name="check" size={20} color={Colors.red.medium} />
                )}
              </View>
            </TouchableOpacity>
            <View
              style={[styles.divider, { backgroundColor: Colors.ui.separator }]}
            />
          </>
        )}

        <Text
          style={[styles.sectionHeader, { color: Colors.ui.textSecondary }]}
        >
          SELECT GROUP
        </Text>
      </View>
    ),
    [
      infoText,
      searchQuery,
      showCreateForm,
      newGroupTitle,
      newGroupDescription,
      isCreating,
      showRemoveOption,
      currentGroupId,
      selectedGroupId,
      onSelectionChange,
      handleCreateGroup,
      Colors,
    ],
  );

  const ListFooterComponent = useMemo(() => {
    if (isFetchingNextPage) {
      return (
        <View style={styles.loadingFooter}>
          <ActivityIndicator size="small" color={Colors.ui.textSecondary} />
        </View>
      );
    }
    return null;
  }, [isFetchingNextPage, Colors]);

  const ListEmptyComponent = useMemo(() => {
    if (isGroupsLoading || externalLoading) {
      return null;
    }
    if (searchQuery) {
      return (
        <Text style={[styles.emptyText, { color: Colors.ui.textSecondary }]}>
          No groups matching "{searchQuery}"
        </Text>
      );
    }
    return (
      <Text style={[styles.emptyText, { color: Colors.ui.textSecondary }]}>
        No groups available. Create one above.
      </Text>
    );
  }, [isGroupsLoading, externalLoading, searchQuery, Colors]);

  if (isGroupsLoading || externalLoading) {
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: Colors.ui.background },
        ]}
      >
        <ActivityIndicator size="large" color={Colors.blue.medium} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={[styles.container, { backgroundColor: Colors.ui.background }]}
    >
      <FlatList
        data={filteredGroups}
        renderItem={renderGroupOption}
        keyExtractor={keyExtractor}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListHeaderComponent={ListHeaderComponent}
        ListFooterComponent={ListFooterComponent}
        ListEmptyComponent={ListEmptyComponent}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.5}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  loadingFooter: {
    paddingVertical: 20,
    alignItems: "center",
  },
  infoBox: {
    flexDirection: "row",
    padding: 12,
    borderRadius: 8,
    gap: 10,
    marginBottom: 16,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  createButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 14,
    borderRadius: 10,
    marginBottom: 20,
    gap: 8,
  },
  createButtonText: {
    fontSize: 15,
    fontWeight: "600",
  },
  createForm: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  createFormTitle: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 12,
  },
  input: {
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    marginBottom: 10,
  },
  textArea: {
    minHeight: 60,
    paddingTop: 12,
  },
  createFormButtons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 4,
  },
  cancelButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  cancelButtonText: {
    fontSize: 15,
  },
  createGroupButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  createGroupButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  sectionHeader: {
    fontSize: 12.5,
    fontWeight: "400",
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  groupOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: "transparent",
  },
  groupOptionContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 0.5,
  },
  groupInfo: {
    flex: 1,
  },
  checkContainer: {
    width: 32,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  groupTitle: {
    fontSize: 15,
    fontWeight: "500",
  },
  groupCount: {
    fontSize: 13,
    marginTop: 2,
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
    marginTop: 20,
  },
  removeOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: "transparent",
  },
  removeTitle: {
    fontSize: 15,
    fontWeight: "500",
  },
  removeSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginVertical: 16,
  },
});
