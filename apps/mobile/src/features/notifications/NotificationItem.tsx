import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import type { NotificationData } from "@pin/contracts/entities";
import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { Swipeable, TouchableOpacity } from "react-native-gesture-handler";
import { SwipeableRow, UserAvatar } from "shared/components";
import { shortTimeAgo } from "shared/utils";
import { useIsDarkMode, useThemeColors } from "src/hooks/useThemeColors";
import { useLevels } from "src/stores/tenantStore";
import { formatLocationWithLevel } from "src/utils/levels";
import { getNotificationIcon } from "./utils";

interface NotificationItemProps {
  notification: NotificationData;
  onMarkAsRead: (id: string) => void;
  onMarkAsUnread: (id: string) => void;
  onDelete: (id: string) => void;
  index: number;
  setOpenSwipeableRef: (ref: Swipeable | null, index: number) => void;
}

const NotificationItem = ({
  notification,
  onMarkAsRead,
  onMarkAsUnread,
  onDelete,
  index,
  setOpenSwipeableRef,
}: NotificationItemProps) => {
  const router = useRouter();
  const Colors = useThemeColors();
  const isDarkMode = useIsDarkMode();
  const levels = useLevels();
  const iconConfig = getNotificationIcon(notification.type, Colors);

  const handleNavigation = () => {
    if (notification.data?.navigateTo === "due-soon-list") {
      router.navigate("/(protected)/overdue-list" as any);
      return;
    }
    if (notification.type.startsWith("INCIDENT_")) {
      const incidentId = notification.data?.incidentId;
      if (incidentId) {
        router.navigate(`/(protected)/incidents/${incidentId}` as any);
      }
      return;
    }
    router.navigate(`/(protected)/pins/${notification.pin?.id}` as any);
  };

  const handlePress = () => {
    if (!notification.isRead) {
      onMarkAsRead(notification.id);
    }
    handleNavigation();
  };

  return (
    <SwipeableRow
      onMarkAsRead={() => onMarkAsRead(notification.id)}
      onMarkAsUnread={() => onMarkAsUnread(notification.id)}
      onDelete={() => onDelete(notification.id)}
      isRead={notification.isRead}
      canDelete={true}
      canMarkAsRead={true}
      setOpenSwipeableRef={setOpenSwipeableRef}
      index={index}
      buttonStyle={styles.customButton}
    >
      <TouchableOpacity
        onPress={handlePress}
        style={[
          styles.notificationItem,
          {
            backgroundColor: isDarkMode ? "transparent" : Colors.ui.card,
            borderBottomColor: Colors.ui.border,
          },
        ]}
        activeOpacity={1}
      >
        <View style={styles.unreadAndAvatar}>
          <View style={styles.unreadContainer}>
            {!notification.isRead && (
              <View
                style={[
                  styles.unreadDot,
                  { backgroundColor: Colors.blue.medium },
                ]}
              />
            )}
          </View>
          {/* Show system icon for system notifications, user avatar for user actions */}
          {notification.actionByUser ? (
            <View style={styles.iconContainer}>
              <UserAvatar user={notification.actionByUser} />
            </View>
          ) : (
            <View
              style={[
                styles.iconContainer,
                { backgroundColor: iconConfig.color },
              ]}
            >
              <Feather
                name={iconConfig.icon as any}
                size={16}
                color={iconConfig.textColor}
              />
            </View>
          )}
        </View>

        <View style={styles.notificationContent}>
          <View style={styles.titleTimeRow}>
            <View style={styles.titleWithIcon}>
              {notification.pin?.convertedToIncident && (
                <Feather
                  name="flag"
                  size={14}
                  color={Colors.red.medium}
                  style={styles.titleIcon}
                />
              )}
              {notification.pin?.recurrenceId && (
                <Feather
                  name="repeat"
                  size={14}
                  color={Colors.purple.medium}
                  style={styles.titleIcon}
                />
              )}
              {notification.type.startsWith("INCIDENT_") && (
                <MaterialCommunityIcons
                  name="shield-half-full"
                  size={14}
                  color={Colors.red.medium}
                  style={styles.titleIcon}
                />
              )}
              <Text
                style={[
                  styles.notificationTitle,
                  {
                    color: Colors.ui.text,
                    fontWeight: notification.isRead ? "500" : "600",
                  },
                ]}
                numberOfLines={1}
              >
                {notification.pin?.title || notification.title}
              </Text>
            </View>
            <Text
              style={[styles.timeAgoText, { color: Colors.ui.textSecondary }]}
            >
              {shortTimeAgo(notification.createdAt)}
            </Text>
          </View>
          {(notification.pin || notification.incident) && (
            <Text
              style={[styles.locationText, { color: Colors.ui.textSecondary }]}
              numberOfLines={1}
            >
              {notification.pin
                ? formatLocationWithLevel(
                    notification.pin.location?.name,
                    notification.pin.levelId,
                    levels,
                  )
                : notification.incident?.location?.name}
            </Text>
          )}

          <Text style={[styles.actionLine, { color: Colors.ui.textSecondary }]}>
            {notification.body}
          </Text>
        </View>
      </TouchableOpacity>
    </SwipeableRow>
  );
};

const styles = StyleSheet.create({
  notificationItem: {
    flexDirection: "row",
    paddingHorizontal: 10,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    alignItems: "flex-start",
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  notificationContent: {
    flex: 1,
  },
  titleTimeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingRight: 6,
    gap: 30,
    marginBottom: 6,
  },
  titleWithIcon: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  titleIcon: {
    marginRight: 6,
  },
  unreadAndAvatar: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  notificationTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
  },
  locationText: {
    fontSize: 12,
    marginBottom: 10,
  },
  actionLine: {
    fontSize: 14,
    fontWeight: "400",
    paddingRight: 32,
  },
  unreadContainer: {
    width: 20,
    height: 20,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 4,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  timeAgoText: {
    fontSize: 16,
  },
  customButton: {
    marginHorizontal: 12,
  },
});

export default NotificationItem;
