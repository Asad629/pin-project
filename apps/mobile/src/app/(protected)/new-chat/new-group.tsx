import { Feather } from "@expo/vector-icons";
import type { User } from "@pin/contracts/entities";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import useUsersData from "hooks/users/useUsersData";
import React, { memo, useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import UserAvatar from "shared/components/people/UserAvatar";
import { toast } from "sonner-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import { getOrCreateGroupChannel } from "src/services/chat";

interface MemberChipProps {
  user: User;
  onRemove: () => void;
}

const MemberChip = memo(function MemberChip({
  user,
  onRemove,
}: MemberChipProps) {
  const themeColors = useThemeColors();
  return (
    <View style={styles.memberChip}>
      <UserAvatar user={user} size={40} />
      <Text
        style={[styles.memberChipName, { color: themeColors.ui.text }]}
        numberOfLines={1}
      >
        {user.firstName}
      </Text>
      <TouchableOpacity
        style={styles.memberChipRemove}
        onPress={onRemove}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Feather name="x-circle" size={16} color={themeColors.gray.medium} />
      </TouchableOpacity>
    </View>
  );
});

export default function NewGroupScreen() {
  const themeColors = useThemeColors();
  const router = useRouter();
  const navigation = useNavigation();
  const params = useLocalSearchParams<{ memberIds: string }>();
  const { data: users } = useUsersData();

  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [groupName, setGroupName] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (params.memberIds && users?.length) {
      const ids = params.memberIds.split(",");
      const members = users.filter((e) => ids.includes(e.id));
      setSelectedUsers(members);
    }
  }, [params.memberIds, users]);

  const handleRemoveUser = useCallback(
    (userId: string) => {
      setSelectedUsers((prev) => {
        const next = prev.filter((u) => u.id !== userId);
        if (next.length < 2) {
          setTimeout(() => router.back(), 0);
        }
        return next;
      });
    },
    [router],
  );

  const handleCreateGroup = useCallback(async () => {
    if (selectedUsers.length < 2 || isCreating) return;

    setIsCreating(true);
    try {
      const memberIds = selectedUsers.map((u) => u.id);
      const result = await getOrCreateGroupChannel(
        memberIds,
        groupName || undefined,
      );
      router.replace({
        pathname: "/(protected)/chat/[type]/[channelId]",
        params: { type: "group", channelId: result.channelId },
      } as never);
    } catch (error) {
      console.error("Failed to create group:", error);
      toast.error("Failed to create group. Please try again.");
      setIsCreating(false);
    }
  }, [selectedUsers, groupName, isCreating, router]);

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={handleCreateGroup} disabled={isCreating}>
          {isCreating ? (
            <ActivityIndicator size="small" color={themeColors.blue.medium} />
          ) : (
            <Text
              style={[styles.headerButton, { color: themeColors.blue.medium }]}
            >
              Create
            </Text>
          )}
        </TouchableOpacity>
      ),
    });
  }, [navigation, handleCreateGroup, isCreating, themeColors.blue.medium]);

  return (
    <View
      style={[styles.container, { backgroundColor: themeColors.ui.background }]}
    >
      <View style={styles.groupNameSection}>
        <TextInput
          style={[
            styles.groupNameInput,
            {
              backgroundColor: themeColors.ui.card,
              color: themeColors.ui.text,
              borderColor: themeColors.ui.border,
            },
          ]}
          placeholder="Group name (optional)"
          placeholderTextColor={themeColors.ui.textSecondary}
          value={groupName}
          onChangeText={setGroupName}
          maxLength={100}
          autoFocus
        />
      </View>

      <View style={styles.membersHeader}>
        <Text
          style={[
            styles.membersHeaderText,
            { color: themeColors.ui.textSecondary },
          ]}
        >
          MEMBERS: {selectedUsers.length}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.membersGrid}>
        {selectedUsers.map((user) => (
          <MemberChip
            key={user.id}
            user={user}
            onRemove={() => handleRemoveUser(user.id)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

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
  groupNameSection: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  groupNameInput: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  membersHeader: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  membersHeaderText: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  membersGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 12,
    gap: 4,
  },
  memberChip: {
    alignItems: "center",
    width: 72,
    paddingVertical: 8,
  },
  memberChipName: {
    fontSize: 12,
    marginTop: 4,
    textAlign: "center",
  },
  memberChipRemove: {
    position: "absolute",
    top: 4,
    right: 6,
  },
});
