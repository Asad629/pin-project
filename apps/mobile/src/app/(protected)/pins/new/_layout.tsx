import { Stack } from "expo-router";
import { Platform } from "react-native";

export default function NewPinLayout() {
  const isIOS = Platform.OS === "ios";

  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerTransparent: isIOS,
          title: "Create Pin",
        }}
      />
      <Stack.Screen
        name="select-assignee"
        options={{
          headerTransparent: isIOS,
          title: "Select Assignee",
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="select-location"
        options={{
          headerTransparent: isIOS,
          title: "",
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="select-equipment"
        options={{
          title: "Select Equipment",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="select-inventory"
        options={{
          title: "Select Inventory",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="select-project"
        options={{
          title: "Select Project",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="followers"
        options={{
          headerTransparent: isIOS,
          title: "Select Followers",
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="select-group"
        options={{
          headerTransparent: isIOS,
          title: "Select Group",
          headerBackButtonDisplayMode: "minimal",
        }}
      />
    </Stack>
  );
}
