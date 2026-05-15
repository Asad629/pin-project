import { Feather } from "@expo/vector-icons";
import { Link } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import useNotifications from "src/hooks/useNotifications";
import { useThemeColors } from "src/hooks/useThemeColors";

export function NotificationsHeader() {
  const Colors = useThemeColors();
  const { unreadCount } = useNotifications();

  return (
    <Link href="/(protected)/notifications" style={styles.button}>
      <View
        style={[
          styles.iconContainer,
          unreadCount > 0 && styles.iconContainerWithBadge,
        ]}
      >
        <Feather name="bell" color={Colors.ui.text} size={24} />
        {unreadCount > 0 && (
          <View
            style={[
              styles.badge,
              {
                backgroundColor: Colors.red.primary,
                borderColor: Colors.ui.background,
              },
            ]}
          >
            <Text style={styles.badgeText}>
              {unreadCount > 99 ? "99+" : String(unreadCount)}
            </Text>
          </View>
        )}
      </View>
    </Link>
  );
}

const styles = StyleSheet.create({
  button: {
    marginTop: 4,
    paddingHorizontal: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  iconContainer: {
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
  },
  iconContainerWithBadge: {
    paddingRight: 18,
  },
  badge: {
    position: "absolute",
    top: 0,
    right: -6,
    borderRadius: 9,
    minWidth: 32,
    height: 23,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
    lineHeight: 12,
  },
});

export default NotificationsHeader;
