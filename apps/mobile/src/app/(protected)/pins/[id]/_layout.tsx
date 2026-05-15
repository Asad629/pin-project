import { Stack } from "expo-router";
import { Platform } from "react-native";

export default function PinModalLayout() {
  const isIOS = Platform.OS === "ios";

  return (
    <Stack
      screenOptions={{
        headerShown: true,
        title: "",
        headerTintColor: "black",
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="edit-pin"
        options={{
          title: "Edit Pin Details",
          headerTransparent: isIOS,
        }}
      />
      <Stack.Screen
        name="mark-complete"
        options={{
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="assign-to"
        options={{
          headerTransparent: isIOS,
          title: "Select Assignee",
        }}
      />
      <Stack.Screen
        name="followers"
        options={{
          headerTransparent: isIOS,
          title: "Followers",
        }}
      />
      <Stack.Screen
        name="convert-to-incident-followers"
        options={{
          headerTransparent: isIOS,
          title: "Select Followers",
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="see-location"
        options={{
          headerTransparent: isIOS,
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
          title: "Link Equipment",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen name="edit-checklist" />
      <Stack.Screen
        name="recurring-options"
        options={{
          headerShown: false,
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="create-from-checklist"
        options={{
          title: "Create Pin From Checklist",
          headerShown: true,
          headerTransparent: isIOS,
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
        name="select-equipment-new"
        options={{
          title: "Select Equipment",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="select-location-new"
        options={{
          headerTransparent: isIOS,
          title: "",
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="select-project"
        options={{
          title: "Add to Project",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="manage-group"
        options={{
          title: "Manage Group",
          headerTransparent: isIOS,
        }}
      />
      <Stack.Screen
        name="convert-to-incident"
        options={{
          headerShown: true,
          headerTransparent: isIOS,
          title: "Convert to Incident",
        }}
      />
      <Stack.Screen
        name="logs"
        options={{
          headerShown: true,
          headerTransparent: isIOS,
          title: "Activity Logs",
          headerBackButtonDisplayMode: "minimal",
        }}
      />
    </Stack>
  );
}
