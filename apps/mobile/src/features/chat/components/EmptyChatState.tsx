import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import { type ChatFilterType } from "./ChatFilterTabs";

interface EmptyChatStateProps {
  filterType: ChatFilterType;
  isSearching?: boolean;
}

function getEmptyStateContent(
  filterType: ChatFilterType,
  isSearching: boolean,
) {
  if (isSearching) {
    return {
      icon: "search" as const,
      title: "No results found",
      subtitle: "Try adjusting your search terms",
    };
  }

  switch (filterType) {
    case "direct":
      return {
        icon: "user" as const,
        title: "No direct chats yet",
        subtitle:
          "Start a conversation with a colleague by tapping the compose button",
      };
    case "group":
      return {
        icon: "users" as const,
        title: "No group chats yet",
        subtitle: "Create a group chat to collaborate with your team",
      };
    case "pins":
      return {
        icon: "map-pin" as const,
        title: "No pin chats yet",
        subtitle:
          "Chats will appear here when you're added to a pin as a follower, assignee, or reporter",
      };
    case "incidents":
      return {
        icon: "shield" as const,
        title: "No incident chats yet",
        subtitle: "Chats will appear here when incidents are created",
      };
    case "all":
    default:
      return {
        icon: "message-circle" as const,
        title: "No conversations yet",
        subtitle:
          "Start a conversation by tapping the compose button in the top right",
      };
  }
}

const EmptyChatState = ({
  filterType,
  isSearching = false,
}: EmptyChatStateProps) => {
  const themeColors = useThemeColors();
  const { icon, title, subtitle } = getEmptyStateContent(
    filterType,
    isSearching,
  );

  return (
    <View style={styles.container}>
      <Feather name={icon} size={64} color={themeColors.ui.textMuted} />
      <Text style={[styles.title, { color: themeColors.ui.text }]}>
        {title}
      </Text>
      <Text style={[styles.subtitle, { color: themeColors.ui.textSecondary }]}>
        {subtitle}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingHorizontal: 40,
    paddingTop: 80,
  },
  title: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: "600",
  },
  subtitle: {
    marginTop: 8,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
});

export default EmptyChatState;
