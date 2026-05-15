import { Stack } from "expo-router";
import { HeaderLeft } from "shared/components";
import { useThemeColors } from "src/hooks/useThemeColors";

export default function NewChatLayout() {
  const themeColors = useThemeColors();
  return (
    <Stack screenOptions={{ headerShadowVisible: false }}>
      <Stack.Screen
        name="index"
        options={{
          title: "",
          headerLeft: () => <HeaderLeft close />,
          headerStyle: { backgroundColor: themeColors.ui.background },
          headerTintColor: themeColors.ui.text,
          headerTitleStyle: { color: themeColors.ui.text },
        }}
      />
      <Stack.Screen
        name="new-group"
        options={{
          title: "New Group",
          headerStyle: { backgroundColor: themeColors.ui.background },
          headerTintColor: themeColors.ui.text,
          headerTitleStyle: { color: themeColors.ui.text },
        }}
      />
    </Stack>
  );
}
