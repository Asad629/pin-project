import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { memo, useCallback, useRef } from "react";
import { StyleSheet, Text } from "react-native";
import { RectButton } from "react-native-gesture-handler";
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from "react-native-gesture-handler/ReanimatedSwipeable";
import { useThemeColors } from "src/hooks/useThemeColors";
import ChatListItem, { type ChatListItemProps } from "./ChatListItem";

interface SwipeableChatListItemProps extends ChatListItemProps {
  channelId: string;
  onArchive: (channelId: string) => void;
  setOpenSwipeableRef?: (ref: SwipeableMethods | null) => void;
  isArchived?: boolean;
}

const NON_ARCHIVABLE_TYPES = new Set(["broadcast", "department"]);

const SwipeableChatListItem = memo(function SwipeableChatListItem({
  channelId,
  onArchive,
  setOpenSwipeableRef,
  isArchived = false,
  ...chatListItemProps
}: SwipeableChatListItemProps) {
  const themeColors = useThemeColors();
  const swipeableRef = useRef<SwipeableMethods | null>(null);

  const handleArchive = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    swipeableRef.current?.close();
    onArchive(channelId);
  }, [channelId, onArchive]);

  const handleSwipeableOpen = useCallback(() => {
    if (setOpenSwipeableRef) {
      setOpenSwipeableRef(swipeableRef.current);
    }
  }, [setOpenSwipeableRef]);

  const renderRightActions = useCallback(
    () => (
      <RectButton
        style={[
          styles.archiveButton,
          { backgroundColor: themeColors.blue.medium },
        ]}
        onPress={handleArchive}
        underlayColor={themeColors.ui.separator}
      >
        <Feather
          name={isArchived ? "inbox" : "archive"}
          size={20}
          color="white"
        />
        <Text style={styles.archiveText}>
          {isArchived ? "Unarchive" : "Archive"}
        </Text>
      </RectButton>
    ),
    [handleArchive, isArchived, themeColors.ui.separator],
  );

  if (NON_ARCHIVABLE_TYPES.has(chatListItemProps.type)) {
    return <ChatListItem {...chatListItemProps} />;
  }

  return (
    <ReanimatedSwipeable
      ref={swipeableRef}
      friction={2}
      rightThreshold={40}
      overshootRight={false}
      onSwipeableOpen={handleSwipeableOpen}
      renderRightActions={renderRightActions}
    >
      <ChatListItem {...chatListItemProps} />
    </ReanimatedSwipeable>
  );
});

const styles = StyleSheet.create({
  archiveButton: {
    justifyContent: "center",
    alignItems: "center",
    width: 80,
    flexDirection: "column",
    gap: 4,
  },
  archiveText: {
    color: "white",
    fontSize: 12,
    fontWeight: "500",
  },
});

export default SwipeableChatListItem;
