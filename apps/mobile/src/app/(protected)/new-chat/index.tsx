import { Feather } from "@expo/vector-icons";
import type { User } from "@pin/contracts/entities";
import { useNavigation, useRouter } from "expo-router";
import useUsersData from "hooks/users/useUsersData";
import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import UserAvatar from "shared/components/people/UserAvatar";
import Checkbox from "shared/components/ui/Checkbox";
import { getFullName } from "shared/utils/name";
import { toast } from "sonner-native";
import useDebounce from "src/hooks/shared/useDebounce";
import { useThemeColors } from "src/hooks/useThemeColors";
import { getOrCreateDirectChannel } from "src/services/chat";
import { useUserProfile } from "src/stores";

interface UserRowProps {
  user: User;
  isSelected: boolean;
  isFirst: boolean;
  isLast: boolean;
  onToggle: () => void;
}

const UserRow = memo(function UserRow({
  user,
  isSelected,
  isFirst,
  isLast,
  onToggle,
}: UserRowProps) {
  const themeColors = useThemeColors();
  return (
    <TouchableOpacity
      style={[
        styles.userRow,
        { backgroundColor: themeColors.ui.card },
        isFirst && styles.userRowFirst,
        isLast && styles.userRowLast,
      ]}
      onPress={onToggle}
      activeOpacity={0.6}
    >
      <UserAvatar user={user} size={40} />
      <View style={styles.userInfo}>
        <Text style={[styles.userName, { color: themeColors.ui.text }]}>
          {user.firstName}{" "}
          <Text style={styles.userLastName}>{user.lastName}</Text>
        </Text>
        {user.departments?.[0]?.name ? (
          <Text
            style={[
              styles.userDepartment,
              { color: themeColors.ui.textSecondary },
            ]}
          >
            {user.departments[0].name}
          </Text>
        ) : null}
      </View>
      <Checkbox checked={isSelected} size={22} />
    </TouchableOpacity>
  );
});

const ItemSeparator = memo(function ItemSeparator() {
  const themeColors = useThemeColors();
  return (
    <View
      style={[
        styles.separatorContainer,
        { backgroundColor: themeColors.ui.card },
      ]}
    >
      <View
        style={[styles.separator, { backgroundColor: themeColors.ui.border }]}
      />
    </View>
  );
});

interface UserSection {
  title: string;
  data: User[];
}

function groupAlphabetically(users: User[]): UserSection[] {
  const sorted = [...users].sort((a, b) => {
    const lastCmp = a.lastName.localeCompare(b.lastName);
    if (lastCmp !== 0) return lastCmp;
    return a.firstName.localeCompare(b.firstName);
  });

  const groups = new Map<string, User[]>();
  for (const emp of sorted) {
    const letter = emp.lastName.charAt(0).toUpperCase() || "#";
    const key = /[A-Z]/.test(letter) ? letter : "#";
    const list = groups.get(key);
    if (list) {
      list.push(emp);
    } else {
      groups.set(key, [emp]);
    }
  }

  return Array.from(groups.entries()).map(([title, data]) => ({ title, data }));
}

export default function NewChatScreen() {
  const themeColors = useThemeColors();
  const router = useRouter();
  const navigation = useNavigation();
  const userProfile = useUserProfile();
  const { data: users, isLoading } = useUsersData();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [isCreating, setIsCreating] = useState(false);

  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const filteredUsers = useMemo(() => {
    if (!users) return [];
    const query = debouncedSearchQuery.toLowerCase();
    return users.filter((user) => {
      if (user.id === userProfile?.id) return false;
      if (!query) return true;
      return (
        getFullName(user).toLowerCase().includes(query) ||
        user.departments?.[0]?.name?.toLowerCase().includes(query)
      );
    });
  }, [users, debouncedSearchQuery, userProfile?.id]);

  const sections = useMemo(
    () => groupAlphabetically(filteredUsers),
    [filteredUsers],
  );

  const handleToggleUser = useCallback((user: User) => {
    setSelectedUsers((prev) => {
      const isSelected = prev.some((u) => u.id === user.id);
      if (isSelected) return prev.filter((u) => u.id !== user.id);
      return [...prev, user];
    });
    setSearchQuery("");
  }, []);

  const handleRemoveUser = useCallback((userId: string) => {
    setSelectedUsers((prev) => prev.filter((u) => u.id !== userId));
  }, []);

  const handleStartDM = useCallback(async () => {
    if (selectedUsers.length !== 1 || isCreating) return;

    setIsCreating(true);
    try {
      const result = await getOrCreateDirectChannel(selectedUsers[0].id);
      router.replace({
        pathname: "/(protected)/chat/[type]/[channelId]",
        params: { type: "direct", channelId: result.channelId },
      } as never);
    } catch (error) {
      console.error("Failed to create chat:", error);
      toast.error("Failed to create conversation. Please try again.");
      setIsCreating(false);
    }
  }, [selectedUsers, isCreating, router]);

  const handleCreateGroup = useCallback(() => {
    const memberIds = selectedUsers.map((u) => u.id).join(",");
    router.push(
      `/(protected)/new-chat/new-group?memberIds=${memberIds}` as never,
    );
  }, [selectedUsers, router]);

  useEffect(() => {
    if (isCreating) {
      navigation.setOptions({
        headerRight: () => (
          <ActivityIndicator size="small" color={themeColors.blue.medium} />
        ),
      });
    } else if (selectedUsers.length === 1) {
      navigation.setOptions({
        headerRight: () => (
          <TouchableOpacity onPress={handleStartDM}>
            <Text
              style={[styles.headerButton, { color: themeColors.blue.medium }]}
            >
              Message
            </Text>
          </TouchableOpacity>
        ),
      });
    } else if (selectedUsers.length >= 2) {
      navigation.setOptions({
        headerRight: () => (
          <TouchableOpacity onPress={handleCreateGroup}>
            <Text
              style={[styles.headerButton, { color: themeColors.blue.medium }]}
            >
              Create group
            </Text>
          </TouchableOpacity>
        ),
      });
    } else {
      navigation.setOptions({
        headerRight: undefined,
      });
    }
  }, [
    navigation,
    selectedUsers.length,
    handleStartDM,
    handleCreateGroup,
    isCreating,
    themeColors.blue.medium,
  ]);

  const renderUserItem = useCallback(
    ({
      item,
      index,
      section,
    }: {
      item: User;
      index: number;
      section: UserSection;
    }) => (
      <UserRow
        user={item}
        isSelected={selectedUsers.some((u) => u.id === item.id)}
        isFirst={index === 0}
        isLast={index === section.data.length - 1}
        onToggle={() => handleToggleUser(item)}
      />
    ),
    [selectedUsers, handleToggleUser],
  );

  const renderSectionHeader = useCallback(
    ({ section }: { section: UserSection }) => (
      <View style={styles.sectionHeader}>
        <Text
          style={[styles.sectionTitle, { color: themeColors.ui.textSecondary }]}
        >
          {section.title}
        </Text>
      </View>
    ),
    [themeColors.ui.textSecondary],
  );

  return (
    <View
      style={[styles.container, { backgroundColor: themeColors.ui.background }]}
    >
      <View
        style={[
          styles.searchContainer,
          {
            backgroundColor: themeColors.ui.card,
            borderColor: themeColors.ui.border,
          },
        ]}
      >
        <Text style={[styles.toLabel, { color: themeColors.ui.textSecondary }]}>
          To:
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.toFieldContent}
          keyboardShouldPersistTaps="handled"
        >
          {selectedUsers.map((user) => (
            <View
              key={user.id}
              style={[styles.chip, { backgroundColor: themeColors.blue.light }]}
            >
              <Text
                style={[styles.chipText, { color: themeColors.blue.medium }]}
                numberOfLines={1}
              >
                {user.firstName}
              </Text>
              <TouchableOpacity
                onPress={() => handleRemoveUser(user.id)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Feather
                  name="x"
                  size={14}
                  color={themeColors.ui.textSecondary}
                />
              </TouchableOpacity>
            </View>
          ))}
          <TextInput
            style={[styles.toFieldInput, { color: themeColors.ui.text }]}
            placeholder={selectedUsers.length === 0 ? "Search people..." : ""}
            placeholderTextColor={themeColors.ui.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
            autoCorrect={false}
            autoFocus
          />
        </ScrollView>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={themeColors.blue.medium} />
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderItem={renderUserItem}
          renderSectionHeader={renderSectionHeader}
          ItemSeparatorComponent={ItemSeparator}
          stickySectionHeadersEnabled={false}
          style={styles.list}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text
                style={[
                  styles.emptyText,
                  { color: themeColors.ui.textSecondary },
                ]}
              >
                {searchQuery ? "No users found" : "No users available"}
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const CARD_RADIUS = 10;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerButton: {
    fontSize: 16,
    fontWeight: "600",
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 44,
    borderRadius: CARD_RADIUS,
    borderWidth: 1,
  },
  toLabel: {
    fontSize: 16,
    fontWeight: "500",
    marginRight: 8,
  },
  toFieldContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  toFieldInput: {
    fontSize: 16,
    minWidth: 120,
    paddingVertical: 0,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    paddingVertical: 6,
    paddingLeft: 12,
    paddingRight: 8,
    gap: 6,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "500",
    maxWidth: 100,
  },
  list: {
    flex: 1,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 6,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  userRow: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 12,
  },
  userRowFirst: {
    borderTopLeftRadius: CARD_RADIUS,
    borderTopRightRadius: CARD_RADIUS,
  },
  userRowLast: {
    borderBottomLeftRadius: CARD_RADIUS,
    borderBottomRightRadius: CARD_RADIUS,
  },
  separatorContainer: {
    marginHorizontal: 16,
    paddingLeft: 64,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
  },
  userInfo: {
    flex: 1,
    gap: 2,
  },
  userName: {
    fontSize: 15,
    fontWeight: "400",
  },
  userLastName: {
    fontWeight: "600",
  },
  userDepartment: {
    fontSize: 13,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 15,
  },
});
