import { Feather, Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import {
  NotificationMenu,
  NotificationSectionList,
} from "features/notifications";
import { useEffect, useLayoutEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import useNotifications from "src/hooks/useNotifications";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";

export default function NotificationsScreen() {
  const Colors = useThemeColors();
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();

  const {
    notifications,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    markAsRead,
    markAsUnread,
    markAllAsRead,
    deleteNotification,
    clearAll,
    unreadCount,
    isLoading,
    isRefetching,
  } = useNotifications({
    unreadOnly: showUnreadOnly,
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const handleMarkAsRead = (notificationId: string) => {
    mixpanel.track("Notification Marked As Read");
    markAsRead(notificationId);
  };

  const handleMarkAsUnread = (notificationId: string) => {
    mixpanel.track("Notification Marked As Unread");
    markAsUnread(notificationId);
  };

  const handleMarkAllAsRead = () => {
    mixpanel.track("All Notifications Marked As Read", { count: unreadCount });
    markAllAsRead();
  };

  const handleDelete = (notificationId: string) => {
    mixpanel.track("Notification Deleted");
    deleteNotification(notificationId);
  };

  const handleClearAll = () => {
    mixpanel.track("All Notifications Deleted", {
      count: notifications.length,
    });
    clearAll();
  };

  const handleUnreadToggle = () => {
    const newValue = !showUnreadOnly;
    mixpanel.track("Notification Filter Changed", {
      filter: newValue ? "unread_only" : "all",
    });
    setShowUnreadOnly(newValue);
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerRight}>
          {(isLoading || isRefetching) && (
            <ActivityIndicator
              size="small"
              color={Colors.gray.dark}
              style={styles.spinner}
            />
          )}
          <Pressable
            onPress={handleUnreadToggle}
            style={styles.menuButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons
              name={showUnreadOnly ? "mail-unread-outline" : "mail-outline"}
              size={22}
              color={showUnreadOnly ? Colors.blue.medium : Colors.gray.dark}
            />
          </Pressable>
          <NotificationMenu
            onMarkAllAsRead={handleMarkAllAsRead}
            onClearAll={handleClearAll}
            hasNotifications={notifications.length > 0}
            hasUnread={unreadCount > 0}
            trigger={
              <Pressable
                style={styles.menuButton}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Feather
                  name="more-horizontal"
                  size={22}
                  color={Colors.gray.dark}
                />
              </Pressable>
            }
          />
        </View>
      ),
    });
  }, [
    navigation,
    showUnreadOnly,
    isLoading,
    isRefetching,
    handleUnreadToggle,
    handleMarkAllAsRead,
    handleClearAll,
    notifications.length,
    unreadCount,
  ]);

  useEffect(() => {
    mixpanel.track("Page Viewed", { page: "Notifications" });
  }, []);

  return (
    <NotificationSectionList
      notifications={notifications}
      onMarkAsRead={handleMarkAsRead}
      onMarkAsUnread={handleMarkAsUnread}
      onDelete={handleDelete}
      refreshing={refreshing}
      onRefresh={handleRefresh}
      onLoadMore={handleLoadMore}
      isLoadingMore={isFetchingNextPage}
      hasMore={hasNextPage}
    />
  );
}

const styles = StyleSheet.create({
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  spinner: {
    marginRight: 4,
  },
  menuButton: {
    paddingHorizontal: 10,
  },
});
