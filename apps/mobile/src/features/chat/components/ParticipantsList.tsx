import useUsersData from "hooks/users/useUsersData";
import { useMemo } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Divider } from "shared/components";
import { useThemeColors } from "src/hooks/useThemeColors";
import type { ChatMember } from "../types";
import ChatUserRow from "./ChatUserRow";

interface ParticipantsListProps {
  members: ChatMember[];
}

function ParticipantsList({ members }: ParticipantsListProps) {
  const themeColors = useThemeColors();
  const { findUserById, isLoading: isUsersLoading } = useUsersData();

  const sortedMembers = useMemo(
    () => [...members].sort((a, b) => a.name.localeCompare(b.name)),
    [members],
  );

  const renderMemberItem = ({ item }: { item: ChatMember }) => {
    const fullUser = findUserById(item.id);
    return (
      <ChatUserRow
        userId={item.id}
        name={item.name}
        image={item.image}
        departments={fullUser?.departments}
      />
    );
  };

  if (isUsersLoading) {
    return (
      <View
        style={[
          styles.centerContainer,
          { backgroundColor: themeColors.ui.background },
        ]}
      >
        <ActivityIndicator size="large" color={themeColors.blue.medium} />
      </View>
    );
  }

  if (members.length === 0) {
    return (
      <View
        style={[
          styles.centerContainer,
          { backgroundColor: themeColors.ui.background },
        ]}
      >
        <Text
          style={[styles.emptyText, { color: themeColors.ui.textSecondary }]}
        >
          No participants found
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      contentInsetAdjustmentBehavior="automatic"
      style={[styles.container, { backgroundColor: themeColors.ui.background }]}
      data={sortedMembers}
      renderItem={renderMemberItem}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.listContainer}
      showsVerticalScrollIndicator={false}
      ItemSeparatorComponent={Divider}
      ListHeaderComponent={
        <Text
          style={[styles.headerText, { color: themeColors.ui.textSecondary }]}
        >
          {members.length}{" "}
          {members.length === 1 ? "participant" : "participants"}
        </Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  emptyText: {
    fontSize: 16,
    textAlign: "center",
  },
  headerText: {
    fontSize: 13,
    marginBottom: 16,
  },
});

export default ParticipantsList;
