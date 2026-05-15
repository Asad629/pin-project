import type { User } from "@pin/contracts/entities";
import useUserSearch from "hooks/users/useUserSearch";
import React, { useMemo } from "react";
import {
  ActivityIndicator,
  FlatList,
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { UserAvatar } from "shared/components";
import { getFullName } from "shared/utils/name";
import { useThemeColors } from "src/hooks/useThemeColors";
import { SearchSourceState, TextComposerState } from "stream-chat";
import {
  AutoCompleteSuggestionList,
  useMessageComposer,
  useStateStore,
} from "stream-chat-expo";
import type { MentionUser } from "../types";

interface MentionAutoCompleteSuggestionListProps {
  channelMemberIds: Set<string>;
  currentUserId: string | undefined;
  onSelectMember: (user: MentionUser, query: string) => void;
  onSelectNonMember: (user: User, query: string) => void;
}

const textComposerStateSelector = (state: TextComposerState) => ({
  suggestions: state.suggestions,
});

const searchSourceStateSelector = (state: SearchSourceState) => ({
  items: state.items,
  loading: state.isLoading,
});

interface StreamMentionItem {
  id: string;
  name?: string;
  image?: string;
  departmentColor?: string;
}

const MentionAutoCompleteSuggestionList = ({
  channelMemberIds,
  currentUserId,
  onSelectMember,
  onSelectNonMember,
}: MentionAutoCompleteSuggestionListProps) => {
  const themeColors = useThemeColors();
  const messageComposer = useMessageComposer();
  const { textComposer } = messageComposer;
  const { suggestions } = useStateStore(
    textComposer.state,
    textComposerStateSelector,
  );
  const { items = [], loading } =
    useStateStore(suggestions?.searchSource.state, searchSourceStateSelector) ??
    {};
  const trigger = suggestions?.trigger;
  const queryText = suggestions?.query || "";

  const isMention = trigger === "@";

  const { data: searchResults = [], isLoading: isSearching } = useUserSearch(
    isMention && queryText ? queryText : null,
    20,
  );

  const hasQuery = isMention && queryText.length > 0;

  const { inChat, others } = useMemo(() => {
    if (!hasQuery) return { inChat: [], others: [] };
    const inChatList: User[] = [];
    const othersList: User[] = [];
    for (const emp of searchResults) {
      if (emp.id === currentUserId) continue;
      if (channelMemberIds.has(emp.id)) {
        inChatList.push(emp);
      } else {
        othersList.push(emp);
      }
    }
    return { inChat: inChatList, others: othersList };
  }, [hasQuery, searchResults, channelMemberIds, currentUserId]);

  if (!isMention) {
    return (
      <View
        style={[
          styles.listWrapper,
          {
            backgroundColor: themeColors.ui.card,
            borderTopColor: themeColors.ui.border,
          },
        ]}
      >
        <AutoCompleteSuggestionList />
      </View>
    );
  }

  const closeSuggestions = () => {
    if (typeof textComposer.closeSuggestions === "function") {
      textComposer.closeSuggestions();
    } else if (typeof (textComposer as any).clearSuggestions === "function") {
      (textComposer as any).clearSuggestions();
    } else if (typeof (textComposer as any).setSuggestions === "function") {
      (textComposer as any).setSuggestions(undefined);
    }
  };

  const handleSelectStreamItem = (item: StreamMentionItem) => {
    const q = queryText;
    closeSuggestions();
    onSelectMember(
      { id: item.id, name: item.name || item.id, image: item.image },
      q,
    );
  };

  const handleSelectMemberUser = (emp: User) => {
    const q = queryText;
    closeSuggestions();
    onSelectMember(
      { id: emp.id, name: getFullName(emp), image: emp.profilePicture },
      q,
    );
  };

  const handleSelectOtherUser = (emp: User) => {
    const q = queryText;
    closeSuggestions();
    onSelectNonMember(emp, q);
  };

  if (!hasQuery) {
    const streamItems = (items as StreamMentionItem[]).filter(
      (item) => item.id !== currentUserId,
    );
    if (loading) {
      return (
        <View
          style={[
            styles.listWrapper,
            styles.loadingContainer,
            {
              backgroundColor: themeColors.ui.card,
              borderTopColor: themeColors.ui.border,
            },
          ]}
        >
          <ActivityIndicator size="small" color={themeColors.blue.medium} />
        </View>
      );
    }
    if (streamItems.length === 0) return null;

    return (
      <View
        style={[
          styles.listWrapper,
          {
            backgroundColor: themeColors.ui.card,
            borderTopColor: themeColors.ui.border,
          },
        ]}
      >
        <FlatList
          data={streamItems}
          keyExtractor={(item) => item.id}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            <Text
              style={[
                styles.sectionHeader,
                {
                  color: themeColors.ui.textSecondary,
                  backgroundColor: themeColors.ui.card,
                },
              ]}
            >
              In this chat
            </Text>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.row,
                { borderBottomColor: themeColors.gray.light },
              ]}
              onPress={() => handleSelectStreamItem(item)}
              activeOpacity={0.6}
            >
              <View
                style={[
                  styles.initialsCircle,
                  {
                    backgroundColor:
                      item.departmentColor || themeColors.gray.medium,
                  },
                ]}
              >
                <Text
                  style={[styles.initialsText, { color: themeColors.white }]}
                >
                  {(item.name || "?")
                    .split(" ")
                    .map((w) => w[0])
                    .join("")
                    .toUpperCase()
                    .slice(0, 2)}
                </Text>
              </View>
              <Text
                style={[
                  styles.rowName,
                  { marginLeft: 12, color: themeColors.ui.text },
                ]}
                numberOfLines={1}
              >
                {item.name || item.id}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>
    );
  }

  if (isSearching) {
    return (
      <View
        style={[
          styles.listWrapper,
          styles.loadingContainer,
          {
            backgroundColor: themeColors.ui.card,
            borderTopColor: themeColors.ui.border,
          },
        ]}
      >
        <ActivityIndicator size="small" color={themeColors.blue.medium} />
      </View>
    );
  }

  if (inChat.length === 0 && others.length === 0) {
    return (
      <View
        style={[
          styles.listWrapper,
          styles.emptyState,
          {
            backgroundColor: themeColors.ui.card,
            borderTopColor: themeColors.ui.border,
          },
        ]}
      >
        <Text
          style={[styles.emptyTitle, { color: themeColors.ui.textSecondary }]}
        >
          No results for &ldquo;{queryText}&rdquo;
        </Text>
      </View>
    );
  }

  const sections: Array<{
    title: string;
    data: User[];
    type: "member" | "other";
  }> = [];
  if (inChat.length > 0) {
    sections.push({ title: "In this chat", data: inChat, type: "member" });
  }
  if (others.length > 0) {
    sections.push({ title: "Others", data: others, type: "other" });
  }

  return (
    <View
      style={[
        styles.listWrapper,
        {
          backgroundColor: themeColors.ui.card,
          borderTopColor: themeColors.ui.border,
        },
      ]}
    >
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        renderSectionHeader={({ section }) => (
          <Text
            style={[
              styles.sectionHeader,
              {
                color: themeColors.ui.textSecondary,
                backgroundColor: themeColors.ui.card,
              },
            ]}
          >
            {section.title}
          </Text>
        )}
        renderItem={({ item, section }) => (
          <TouchableOpacity
            style={[styles.row, { borderBottomColor: themeColors.gray.light }]}
            onPress={() =>
              section.type === "member"
                ? handleSelectMemberUser(item)
                : handleSelectOtherUser(item)
            }
            activeOpacity={0.6}
          >
            <UserAvatar user={item} size={32} />
            <View style={styles.rowTextContainer}>
              <Text
                style={[styles.rowName, { color: themeColors.ui.text }]}
                numberOfLines={1}
              >
                {getFullName(item)}
              </Text>
              {!!item.departments?.[0]?.name && (
                <Text
                  style={[
                    styles.rowDepartment,
                    { color: themeColors.ui.textSecondary },
                  ]}
                  numberOfLines={1}
                >
                  {item.departments[0].name}
                </Text>
              )}
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  listWrapper: {
    marginBottom: 34,
    width: "100%",
    alignSelf: "stretch",
    borderTopWidth: StyleSheet.hairlineWidth,
    maxHeight: 280,
  },
  loadingContainer: {
    paddingVertical: 16,
    alignItems: "center",
  },
  emptyState: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  emptyTitle: {
    fontSize: 13,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  initialsCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  initialsText: {
    fontSize: 12,
    fontWeight: "600",
  },
  rowTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  rowName: {
    fontSize: 15,
    fontWeight: "600",
  },
  rowDepartment: {
    marginTop: 1,
    fontSize: 12,
  },
});

export default MentionAutoCompleteSuggestionList;
