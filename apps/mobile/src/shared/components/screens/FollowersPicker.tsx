import type { Department } from "@pin/contracts/entities";
import { useNavigation } from "expo-router";
import { useDebounce, useUsersData } from "hooks";
import React, { useCallback, useLayoutEffect, useMemo } from "react";
import { Platform, StyleSheet, Text, TouchableOpacity } from "react-native";
import { HeaderWithSearch, Spinner } from "shared/components";
import UserSelectionSectionList from "shared/components/people/UserSelectionSectionList";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useUserSelection } from "src/shared/hooks/useUserSelection";
import { useUserProfile } from "stores";

interface FollowersPickerProps {
  mode?: "create" | "edit";
  initialFollowerIds: string[];
  disabledUserIds?: string[];
  onSave: (selectedIds: string[]) => void | Promise<void>;
  isSaving?: boolean;
  title?: string;
  children?: React.ReactNode;
}

export default function FollowersPicker({
  mode = "create",
  initialFollowerIds,
  disabledUserIds = [],
  onSave,
  isSaving = false,
  title = "Followers",
  children,
}: FollowersPickerProps) {
  const navigation = useNavigation();
  const Colors = useThemeColors();
  const { data: fetchedUsers, isLoading } = useUsersData();
  const userProfile = useUserProfile();
  const [searchQuery, setSearchQuery] = React.useState("");
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const isEditMode = mode === "edit";

  const {
    selectedUserIds,
    savedUserIds,
    unsavedChanges,
    handleToggleUser,
    handleDepartmentAction,
    markSaved,
  } = useUserSelection({
    initialIds: initialFollowerIds,
    trackChanges: isEditMode,
  });

  const handleSave = useCallback(async () => {
    const ids = Array.from(selectedUserIds);
    await onSave(ids);
    if (isEditMode) {
      markSaved();
    }
    navigation.goBack();
  }, [selectedUserIds, onSave, isEditMode, markSaved, navigation]);

  const saveDisabled = isEditMode ? isSaving || !unsavedChanges : isSaving;

  useLayoutEffect(() => {
    const headerRightButton = () => (
      <TouchableOpacity
        onPress={handleSave}
        disabled={saveDisabled}
        style={styles.headerButton}
      >
        {isSaving ? (
          <Spinner noContainer size="small" color={Colors.blue.medium} />
        ) : (
          <Text
            style={[
              styles.headerButtonText,
              {
                color: saveDisabled
                  ? Colors.ui.textSecondary
                  : Colors.blue.medium,
              },
            ]}
          >
            Save
          </Text>
        )}
      </TouchableOpacity>
    );

    if (Platform.OS === "ios") {
      navigation.setOptions({
        headerSearchBarOptions: {
          placeholder: "Search by name or department",
          onChangeText: (event: { nativeEvent: { text: string } }) =>
            setSearchQuery(event.nativeEvent.text),
          onCancelButtonPress: () => setSearchQuery(""),
          hideNavigationBar: false,
          hideWhenScrolling: false,
        },
        headerRight: headerRightButton,
      });
    } else {
      navigation.setOptions({
        headerLeft: () => (
          <HeaderWithSearch
            title={title}
            searchPlaceholder="Search by name or department"
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
        ),
        headerTitle: () => null,
        headerStyle: { height: 100 },
        headerRight: headerRightButton,
      });
    }
  }, [
    navigation,
    handleSave,
    saveDisabled,
    isSaving,
    searchQuery,
    Colors,
    title,
  ]);

  const disabledSet = useMemo(
    () => new Set(disabledUserIds),
    [disabledUserIds],
  );

  const currentUserDepartmentIds = useMemo(
    () => new Set(userProfile.departments?.map((d: Department) => d.id) || []),
    [userProfile.departments],
  );

  if (isLoading) {
    return <Spinner />;
  }

  return (
    <>
      <UserSelectionSectionList
        users={fetchedUsers || []}
        selectedUserIds={selectedUserIds}
        onToggleUser={handleToggleUser}
        onDepartmentAction={handleDepartmentAction}
        disabledUserIds={disabledSet}
        searchQuery={debouncedSearchQuery}
        savedUserIds={isEditMode ? savedUserIds : undefined}
        currentUserId={userProfile.id}
        currentUserDepartmentIds={currentUserDepartmentIds}
      />
      {children}
    </>
  );
}

export { useUserSelection } from "src/shared/hooks/useUserSelection";

const styles = StyleSheet.create({
  headerButton: {
    paddingHorizontal: 4,
    paddingVertical: 8,
    justifyContent: "center",
    alignItems: "center",
    minWidth: 44,
  },
  headerButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
