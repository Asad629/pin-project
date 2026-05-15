import { Feather } from "@expo/vector-icons";
import { NativeTabs } from "expo-router/unstable-native-tabs";
import useUserServices from "hooks/users/useUserServices";
import { StyleSheet, View } from "react-native";
import { FloatingCreateButton } from "shared/components/ui";
import { useChatContext } from "src/contexts/ChatContext";
import { useIsDarkMode, useThemeColors } from "src/hooks/useThemeColors";

export default function TabLayout() {
  const { user } = useUserServices();
  const isDndEnabled = user?.doNotDisturb;
  const { unreadCount } = useChatContext();
  const Colors = useThemeColors();
  const isDark = useIsDarkMode();

  const tabInactive = Colors.gray.medium;
  const tabActive = isDark ? "#FFFFFF" : "#000000";

  return (
    <View
      style={[styles.container, { backgroundColor: Colors.gray.background }]}
    >
      <NativeTabs
        iconColor={{ default: tabInactive, selected: tabActive }}
        labelStyle={{
          default: { color: tabInactive },
          selected: { color: tabActive },
        }}
        disableTransparentOnScrollEdge={true}
      >
        <NativeTabs.Trigger name="(overview)">
          <NativeTabs.Trigger.Icon
            src={<NativeTabs.Trigger.VectorIcon family={Feather} name="grid" />}
          />
          <NativeTabs.Trigger.Label>Overview</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="pins">
          <NativeTabs.Trigger.Icon
            src={
              <NativeTabs.Trigger.VectorIcon family={Feather} name="map-pin" />
            }
          />
          <NativeTabs.Trigger.Label>Pins</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="chat">
          <NativeTabs.Trigger.Icon
            src={
              <NativeTabs.Trigger.VectorIcon
                family={Feather}
                name="message-circle"
              />
            }
          />
          <NativeTabs.Trigger.Label>Chat</NativeTabs.Trigger.Label>
          {unreadCount > 0 && (
            <NativeTabs.Trigger.Badge>
              {unreadCount > 99 ? "99+" : String(unreadCount)}
            </NativeTabs.Trigger.Badge>
          )}
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="more">
          <NativeTabs.Trigger.Icon
            src={
              <NativeTabs.Trigger.VectorIcon
                family={Feather}
                name="more-horizontal"
              />
            }
          />
          <NativeTabs.Trigger.Label>More</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      </NativeTabs>

      {isDndEnabled && <View style={styles.dndOverlay} pointerEvents="none" />}
      <FloatingCreateButton />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  dndOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.08)",
  },
});
