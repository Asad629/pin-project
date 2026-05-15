import type { Department, User } from "@pin/contracts/entities";
import React, { useCallback, useMemo, useState } from "react";
import {
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Checkbox from "shared/components/ui/Checkbox";
import Divider from "shared/components/ui/Divider";
import MeBadge from "shared/components/ui/MeBadge";
import { getFullName } from "shared/utils/name";
import { useThemeColors } from "src/hooks/useThemeColors";
import DepartmentHeaderWithActions, {
  type DepartmentAction,
} from "./DepartmentHeaderWithActions";
import UserAvatar from "./UserAvatar";

interface SectionItem {
  user: User;
  sectionDeptId: string;
}

interface DepartmentSection {
  title: string;
  department: Department;
  hasSavedUsers: boolean;
  data: SectionItem[];
}

interface UserRowProps {
  user: User;
  isSelected: boolean;
  isMe: boolean;
  isDisabled: boolean;
  onPress: () => void;
}

const UserRow = React.memo<UserRowProps>(
  ({ user, isSelected, isMe, isDisabled, onPress }) => {
    const Colors = useThemeColors();

    return (
      <TouchableOpacity
        style={[styles.userRowContainer, isDisabled && styles.userRowDisabled]}
        onPress={onPress}
        disabled={isDisabled}
      >
        <UserAvatar user={user} size={28} />
        <View style={styles.userRowDataContainer}>
          <View style={styles.nameContainer}>
            <Text style={[styles.userName, { color: Colors.ui.text }]}>
              {getFullName(user)}
            </Text>
            {isMe && <MeBadge />}
          </View>
        </View>
        <Checkbox checked={isSelected || isDisabled} />
      </TouchableOpacity>
    );
  },
);

interface UserSelectionSectionListProps {
  users: User[];
  selectedUserIds: Set<string>;
  onToggleUser: (user: User) => void;
  onDepartmentAction: (usersInDept: User[], action: DepartmentAction) => void;
  disabledUserIds?: Set<string>;
  searchQuery?: string;
  savedUserIds?: Set<string>;
  currentUserId?: string;
  currentUserDepartmentIds?: Set<string>;
}

export default function UserSelectionSectionList({
  users,
  selectedUserIds,
  onToggleUser,
  onDepartmentAction,
  disabledUserIds,
  searchQuery = "",
  savedUserIds,
  currentUserId,
  currentUserDepartmentIds,
}: UserSelectionSectionListProps) {
  const Colors = useThemeColors();
  const [expandedDeptIds, setExpandedDeptIds] = useState<Set<string>>(
    new Set(),
  );

  const toggleDeptExpanded = useCallback((deptId: string) => {
    setExpandedDeptIds((prev) => {
      const next = new Set(prev);
      if (next.has(deptId)) {
        next.delete(deptId);
      } else {
        next.add(deptId);
      }
      return next;
    });
  }, []);

  const sectionData = useMemo(() => {
    const lowercaseQuery = searchQuery.toLowerCase();
    const isSearching = lowercaseQuery.length > 0;

    const departmentGroups = new Map<
      string,
      { department: Department; users: User[] }
    >();

    users.forEach((user) => {
      const depts = user.departments || [];
      if (depts.length === 0) return;

      const matchesSearch =
        !isSearching ||
        depts.some(
          (dept) =>
            getFullName(user).toLowerCase().includes(lowercaseQuery) ||
            dept.name?.toLowerCase().includes(lowercaseQuery),
        );
      if (!matchesSearch) return;

      for (const dept of depts) {
        if (!departmentGroups.has(dept.id)) {
          departmentGroups.set(dept.id, { department: dept, users: [] });
        }
        departmentGroups.get(dept.id)!.users.push(user);
      }
    });

    const sections: DepartmentSection[] = Array.from(
      departmentGroups.values(),
    ).map(({ department, users: deptUsers }) => {
      const hasSavedUsers = savedUserIds
        ? deptUsers.some((user) => savedUserIds.has(user.id))
        : false;
      const sorted = savedUserIds
        ? [...deptUsers].sort((a, b) => {
            const aIsSaved = savedUserIds.has(a.id);
            const bIsSaved = savedUserIds.has(b.id);
            if (aIsSaved && !bIsSaved) return -1;
            if (!aIsSaved && bIsSaved) return 1;
            return 0;
          })
        : deptUsers;

      const isExpanded = isSearching || expandedDeptIds.has(department.id);

      return {
        title: department.name,
        department,
        hasSavedUsers,
        data: isExpanded
          ? sorted.map((user) => ({ user, sectionDeptId: department.id }))
          : [],
      };
    });

    return sections.sort((a, b) => {
      const aIsOwn = currentUserDepartmentIds?.has(a.department.id) ?? false;
      const bIsOwn = currentUserDepartmentIds?.has(b.department.id) ?? false;
      if (aIsOwn && !bIsOwn) return -1;
      if (!aIsOwn && bIsOwn) return 1;

      if (savedUserIds) {
        if (a.hasSavedUsers && !b.hasSavedUsers) return -1;
        if (!a.hasSavedUsers && b.hasSavedUsers) return 1;
      }

      return a.title.localeCompare(b.title);
    });
  }, [
    users,
    searchQuery,
    savedUserIds,
    currentUserDepartmentIds,
    expandedDeptIds,
  ]);

  const renderItem = useCallback(
    ({ item }: { item: SectionItem }) => {
      const { user } = item;
      const isSelected = selectedUserIds.has(user.id);
      const isMe = user.id === currentUserId;
      const isDisabled = disabledUserIds?.has(user.id) ?? false;

      return (
        <UserRow
          user={user}
          isSelected={isSelected}
          isMe={isMe}
          isDisabled={isDisabled}
          onPress={() => onToggleUser(user)}
        />
      );
    },
    [selectedUserIds, currentUserId, disabledUserIds, onToggleUser],
  );

  const renderSectionHeader = useCallback(
    ({ section }: { section: DepartmentSection }) => {
      const allUsersInDept = users.filter((u) =>
        u.departments?.some((d) => d.id === section.department.id),
      );

      return (
        <DepartmentHeaderWithActions
          department={section.department}
          users={allUsersInDept}
          selectedUserIds={selectedUserIds}
          onSelectionChange={(action) =>
            onDepartmentAction(allUsersInDept, action)
          }
          isCollapsed={!expandedDeptIds.has(section.department.id)}
          onToggleCollapse={() => toggleDeptExpanded(section.department.id)}
        />
      );
    },
    [
      users,
      selectedUserIds,
      onDepartmentAction,
      expandedDeptIds,
      toggleDeptExpanded,
    ],
  );

  return (
    <SectionList
      style={{ backgroundColor: Colors.ui.card }}
      contentInsetAdjustmentBehavior="automatic"
      showsVerticalScrollIndicator={false}
      sections={sectionData}
      keyExtractor={(item) => `${item.sectionDeptId}-${item.user.id}`}
      renderItem={renderItem}
      renderSectionHeader={renderSectionHeader}
      ItemSeparatorComponent={Divider}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      removeClippedSubviews={true}
      maxToRenderPerBatch={10}
      windowSize={10}
      initialNumToRender={20}
    />
  );
}

const styles = StyleSheet.create({
  userRowContainer: {
    paddingHorizontal: 20,
    paddingLeft: 30,
    paddingVertical: 16,
    alignItems: "center",
    gap: 8,
    flexDirection: "row",
  },
  userRowDataContainer: {
    alignItems: "flex-start",
    flex: 1,
  },
  nameContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  userName: {
    fontSize: 14,
  },
  userRowDisabled: {
    opacity: 0.6,
  },
});
