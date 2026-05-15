import { Stack } from "expo-router";
import { Platform } from "react-native";
import { HeaderLeft } from "shared/components";
import { useThemeColors } from "src/hooks/useThemeColors";

export default function ManageProjectLayout() {
  const Colors = useThemeColors();
  const isIOS = Platform.OS === "ios";

  return (
    <Stack
      screenOptions={{
        headerTransparent: isIOS,
        headerBackButtonDisplayMode: "minimal",
        headerTintColor: Colors.ui.text,
        headerTitleStyle: { color: Colors.ui.text },
      }}
    >
      <Stack.Screen
        name="followers"
        options={{
          title: "Edit Followers",
          headerLeft: () => <HeaderLeft />,
        }}
      />
      <Stack.Screen
        name="upsert-category"
        options={{ title: "Category", headerTransparent: false }}
      />
      <Stack.Screen
        name="add-pins-to-category"
        options={{ title: "Add Pins", headerTransparent: false }}
      />
    </Stack>
  );
}
