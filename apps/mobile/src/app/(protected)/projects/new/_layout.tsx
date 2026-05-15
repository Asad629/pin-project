import { Stack } from "expo-router";
import { Platform } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

export default function NewProject() {
  const isIOS = Platform.OS === "ios";
  const Colors = useThemeColors();

  return (
    <Stack
      screenOptions={{
        headerTintColor: Colors.purple.medium,
        headerTitleStyle: {
          color: Colors.ui.text,
        },
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          headerTransparent: isIOS,
          title: "Create Project",
        }}
      />
      <Stack.Screen
        name="followers"
        options={{
          title: "Select Followers",
        }}
      />
      <Stack.Screen
        name="categories"
        options={{
          title: "Categories",
        }}
      />
    </Stack>
  );
}
