import { Stack } from "expo-router";
import { Platform } from "react-native";
import {
  NotificationsHeader,
  ProfileHeader,
} from "shared/components/navigation";
import { useThemeColors } from "src/hooks/useThemeColors";

export default function OverviewLayout() {
  const Colors = useThemeColors();

  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerTransparent: Platform.OS === "ios",
          headerStyle:
            Platform.OS === "android"
              ? { backgroundColor: Colors.ui.background }
              : undefined,
          headerShadowVisible: false,
          headerLargeTitle: false,
          headerTitle: "",
          headerLeft: () => <ProfileHeader />,
          headerRight: () => <NotificationsHeader />,
        }}
      />
      <Stack.Screen
        name="due-soon-list"
        options={{
          headerShown: true,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="daily-summary"
        options={{
          headerShown: true,
          headerShadowVisible: false,
          headerTransparent: Platform.OS === "ios",
          headerBackButtonDisplayMode: "minimal",
          headerTitle: "Yesterday's Summary",
        }}
      />
    </Stack>
  );
}
