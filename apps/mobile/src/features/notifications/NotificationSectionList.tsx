import { Feather } from "@expo/vector-icons";
import type { NotificationData } from "@pin/contracts/entities";
import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  NativeScrollEvent,
  NativeSyntheticEvent,
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Swipeable } from "react-native-gesture-handler";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeColors } from "src/hooks/useThemeColors";
import EmptyNotifications from "./EmptyNotifications";
import NotificationItem from "./NotificationItem";
import { categorizeNotificationsByDate } from "./utils";

const SCROLL_THRESHOLD = 300;

interface NotificationSectionListProps {
  notifications: NotificationData[];
  onMarkAsRead: (id: string) => void;
  onMarkAsUnread: (id: string) => void;
  onDelete: (id: string) => void;
  refreshing?: boolean;
  onRefresh?: () => void;
  onLoadMore?: () => void;
  isLoadingMore?: boolean;
  hasMore?: boolean;
  listHeaderComponent?: React.ReactElement;
}

const NotificationSectionList = ({
  notifications,
  onMarkAsRead,
  onMarkAsUnread,
  onDelete,
  refreshing = false,
  onRefresh,
  onLoadMore,
  isLoadingMore = false,
  hasMore = false,
  listHeaderComponent,
}: NotificationSectionListProps) => {
  const Colors = useThemeColors();
  const sections = useMemo(
    () => categorizeNotificationsByDate(notifications),
    [notifications],
  );
  const openSwipeableRef = useRef<Swipeable | null>(null);
  const listRef = useRef<SectionList>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const insets = useSafeAreaInsets();

  const setOpenSwipeableRef = (ref: Swipeable | null) => {
    if (openSwipeableRef.current && openSwipeableRef.current !== ref) {
      openSwipeableRef.current.close();
    }
    openSwipeableRef.current = ref;
  };

  const handleScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offsetY = e.nativeEvent.contentOffset.y;
      setShowScrollTop(offsetY > SCROLL_THRESHOLD);
    },
    [],
  );

  const handleScrollToTop = () => {
    listRef.current?.scrollToLocation({
      sectionIndex: 0,
      itemIndex: 0,
      animated: true,
    });
  };

  const handleScrollBeginDrag = () => {
    if (openSwipeableRef.current) {
      openSwipeableRef.current.close();
    }
  };

  const renderSectionHeader = ({
    section,
  }: {
    section: { title: string; data: NotificationData[] };
  }) => (
    <View
      style={[
        styles.sectionHeader,
        {
          backgroundColor: Colors.ui.background,
          borderBottomColor: Colors.ui.border,
        },
      ]}
    >
      <Text
        style={[styles.sectionHeaderText, { color: Colors.ui.textSecondary }]}
      >
        {section.title}
      </Text>
    </View>
  );

  const renderItem = ({
    item,
    index,
  }: {
    item: NotificationData;
    index: number;
  }) => (
    <NotificationItem
      notification={item}
      onMarkAsRead={onMarkAsRead}
      onMarkAsUnread={onMarkAsUnread}
      onDelete={onDelete}
      index={index}
      setOpenSwipeableRef={setOpenSwipeableRef}
    />
  );

  const renderFooter = () => {
    if (!isLoadingMore) return null;

    return (
      <View style={styles.loadingFooter}>
        <ActivityIndicator size="small" color={Colors.ui.textSecondary} />
      </View>
    );
  };

  const handleEndReached = () => {
    if (hasMore && !isLoadingMore && onLoadMore) {
      onLoadMore();
    }
  };

  const isEmpty = notifications.length === 0;

  return (
    <>
      <SectionList
        ref={listRef}
        sections={sections}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        style={[styles.container, { backgroundColor: Colors.ui.background }]}
        contentContainerStyle={isEmpty ? undefined : styles.contentContainer}
        contentInsetAdjustmentBehavior="automatic"
        stickySectionHeadersEnabled={true}
        ListHeaderComponent={listHeaderComponent}
        refreshControl={
          onRefresh ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.ui.textSecondary}
            />
          ) : undefined
        }
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<EmptyNotifications />}
        ListFooterComponent={renderFooter}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.5}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        onScrollBeginDrag={handleScrollBeginDrag}
      />

      {showScrollTop && (
        <Animated.View
          entering={FadeIn.duration(200)}
          exiting={FadeOut.duration(200)}
          style={[
            styles.scrollTopButton,
            { bottom: 24 + insets.bottom, backgroundColor: Colors.blue.medium },
          ]}
        >
          <TouchableOpacity
            onPress={handleScrollToTop}
            activeOpacity={0.8}
            style={styles.scrollTopTouchable}
          >
            <Feather name="arrow-up" size={20} color="white" />
          </TouchableOpacity>
        </Animated.View>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
  },
  sectionHeaderText: {
    fontSize: 12,
    fontWeight: "500",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  loadingFooter: {
    paddingVertical: 20,
    alignItems: "center",
  },
  scrollTopButton: {
    position: "absolute",
    right: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  scrollTopTouchable: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default NotificationSectionList;
