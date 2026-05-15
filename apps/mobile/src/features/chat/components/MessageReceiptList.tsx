import useUsersData from "hooks/users/useUsersData";
import {
  ActivityIndicator,
  SectionList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Divider } from "shared/components";
import { timeAgo } from "shared/utils";
import { useThemeColors } from "src/hooks/useThemeColors";
import type { ReadReceipt } from "../utils/readStatus";
import ChatUserRow from "./ChatUserRow";

interface Section {
  title: string;
  data: ReadReceipt[];
}

interface MessageReceiptListProps {
  sections: Section[];
}

function MessageReceiptList({ sections }: MessageReceiptListProps) {
  const themeColors = useThemeColors();
  const { findUserById, isLoading: isUsersLoading } = useUsersData();

  const renderReceiptItem = ({ item }: { item: ReadReceipt }) => {
    const fullUser = findUserById(item.userId);
    const isRead = item.readAt !== null;

    return (
      <ChatUserRow
        userId={item.userId}
        name={item.name}
        image={item.image}
        departments={fullUser?.departments}
        rightContent={
          isRead ? (
            <Text
              style={[
                styles.timestampText,
                { color: themeColors.ui.textSecondary },
              ]}
            >
              {timeAgo(item.readAt!)}
            </Text>
          ) : undefined
        }
      />
    );
  };

  const renderSectionHeader = ({ section }: { section: { title: string } }) => (
    <View
      style={[
        styles.sectionHeader,
        { backgroundColor: themeColors.ui.background },
      ]}
    >
      <Text
        style={[
          styles.sectionHeaderText,
          { color: themeColors.ui.textSecondary },
        ]}
      >
        {section.title}
      </Text>
    </View>
  );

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

  if (sections.length === 0) {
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
          No message info available
        </Text>
      </View>
    );
  }

  return (
    <SectionList
      contentInsetAdjustmentBehavior="automatic"
      style={[styles.container, { backgroundColor: themeColors.ui.background }]}
      sections={sections}
      renderItem={renderReceiptItem}
      renderSectionHeader={renderSectionHeader}
      keyExtractor={(item) => item.userId}
      contentContainerStyle={styles.listContainer}
      showsVerticalScrollIndicator={false}
      stickySectionHeadersEnabled={false}
      ItemSeparatorComponent={Divider}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingTop: 8,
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
  sectionHeader: {
    paddingTop: 16,
    paddingBottom: 8,
  },
  sectionHeaderText: {
    fontSize: 13,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  timestampText: {
    fontSize: 13,
  },
});

export default MessageReceiptList;
