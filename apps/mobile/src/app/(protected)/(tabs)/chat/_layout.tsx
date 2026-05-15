import { Stack } from "expo-router";
import { Platform } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

export default function ChatListLayout() {
  const themeColors = useThemeColors();
  const isIOS = Platform.OS === "ios";
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerShown: true,
          headerLargeTitle: true,
          headerTitle: "Chats",
          headerShadowVisible: false,
          headerLargeTitleShadowVisible: false,
          headerTransparent: isIOS,
          headerStyle: !isIOS
            ? { backgroundColor: themeColors.ui.background }
            : undefined,
          headerLargeStyle: !isIOS
            ? { backgroundColor: themeColors.ui.background }
            : undefined,
          contentStyle: { backgroundColor: themeColors.ui.background },
          headerTintColor: themeColors.ui.text,
          headerTitleStyle: { color: themeColors.ui.text },
          headerLargeTitleStyle: { color: themeColors.ui.text },
        }}
      />
      <Stack.Screen
        name="chat-search"
        options={{
          headerShown: false,
          animation: "fade_from_bottom",
        }}
      />
      <Stack.Screen
        name="archived-chats"
        options={{
          title: "Archived",
          headerShown: true,
          headerShadowVisible: false,
          headerBackButtonDisplayMode: "minimal",
          headerStyle: { backgroundColor: themeColors.ui.background },
          headerTintColor: themeColors.ui.text,
          headerTitleStyle: { color: themeColors.ui.text },
        }}
      />
    </Stack>
  );
}
