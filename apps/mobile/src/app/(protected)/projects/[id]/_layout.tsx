import { Stack } from "expo-router";
import { Platform } from "react-native";

export default function ProjectDetailsLayout() {
  const isIOS = Platform.OS === "ios";

  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="edit"
        options={{
          headerTransparent: isIOS,
          title: "Edit Project",
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="followers"
        options={{
          headerTransparent: isIOS,
          title: "Followers",
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen name="manage" options={{ headerShown: false }} />
      <Stack.Screen name="media" options={{ headerShown: false }} />
      <Stack.Screen
        name="logs"
        options={{
          headerShown: true,
          headerTransparent: isIOS,
          title: "Activity Logs",
          headerBackButtonDisplayMode: "minimal",
          headerTintColor: "black",
        }}
      />
    </Stack>
  );
}
