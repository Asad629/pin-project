import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { formatChatTimestamp } from "shared/utils/dateUtils";
import { useThemeColors } from "src/hooks/useThemeColors";
import type { MessageSearchResult } from "../types";
import { escapeRegex } from "../utils/escapeRegex";
import ChannelAvatar, { type ChannelAvatarProps } from "./ChannelAvatar";

export interface SearchResultItemProps {
  result: MessageSearchResult;
  searchQuery: string;
  onPress: (result: MessageSearchResult) => void;
  avatarProps?: Omit<ChannelAvatarProps, "type" | "size">;
}

const CONTEXT_CHARS = 20;

function HighlightedText({ text, query }: { text: string; query: string }) {
  const themeColors = useThemeColors();
  if (!query.trim()) return <>{text}</>;

  const escaped = escapeRegex(query.trim());
  const matchIndex = text.search(new RegExp(escaped, "i"));

  let displayText = text;
  if (matchIndex > CONTEXT_CHARS) {
    const trimStart = text.lastIndexOf(" ", matchIndex - CONTEXT_CHARS);
    displayText =
      "…" + text.slice(trimStart > 0 ? trimStart : matchIndex - CONTEXT_CHARS);
  }

  const regex = new RegExp(`(${escaped})`, "gi");
  const parts = displayText.split(regex);

  return (
    <>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <Text
            key={i}
            style={[
              styles.highlight,
              {
                color: themeColors.ui.text,
                backgroundColor: themeColors.yellow.light,
              },
            ]}
          >
            {part}
          </Text>
        ) : (
          part
        ),
      )}
    </>
  );
}

const AVATAR_SIZE = 40;

const SearchResultItem = memo(function SearchResultItem({
  result,
  searchQuery,
  onPress,
  avatarProps,
}: SearchResultItemProps) {
  const themeColors = useThemeColors();
  const senderPrefix =
    result.channelType !== "direct" && result.senderName
      ? `${result.senderName}: `
      : null;
  return (
    <Pressable
      style={[styles.container, { backgroundColor: themeColors.ui.card }]}
      onPress={() => onPress(result)}
    >
      <View style={styles.avatarContainer}>
        <ChannelAvatar
          type={result.channelType}
          size={AVATAR_SIZE}
          {...avatarProps}
        />
      </View>
      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text
            style={[styles.channelName, { color: themeColors.ui.text }]}
            numberOfLines={1}
          >
            {result.channelName || "Unnamed Channel"}
          </Text>
          <Text
            style={[styles.timestamp, { color: themeColors.ui.textSecondary }]}
          >
            {formatChatTimestamp(result.createdAt)}
          </Text>
        </View>
        <Text
          style={[styles.messageText, { color: themeColors.ui.textSecondary }]}
          numberOfLines={2}
        >
          {senderPrefix ? (
            <Text
              style={[styles.senderName, { color: themeColors.ui.textMuted }]}
            >
              {senderPrefix}
            </Text>
          ) : null}
          <HighlightedText text={result.messageText} query={searchQuery} />
        </Text>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  avatarContainer: {
    marginRight: 12,
  },
  content: {
    flex: 1,
    gap: 2,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  channelName: {
    fontSize: 15,
    fontWeight: "600",
    flex: 1,
    marginRight: 8,
  },
  timestamp: {
    fontSize: 12,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  senderName: {
    fontWeight: "600",
  },
  highlight: {
    fontWeight: "700",
  },
});

export default SearchResultItem;
