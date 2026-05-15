import { Stack } from "expo-router";
import { Platform } from "react-native";

export default function IncidentDetailLayout() {
  const isIOS = Platform.OS === "ios";

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen
        name="followers"
        options={{
          headerShown: true,
          title: "Followers",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="see-location"
        options={{
          headerShown: true,
          title: "Location",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="select-location"
        options={{
          headerShown: true,
          title: "Edit Location",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="select-equipment"
        options={{
          headerShown: true,
          title: "Link Equipment",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="view-report"
        options={{
          headerShown: true,
          title: "Report",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="edit-report"
        options={{
          headerShown: true,
          title: "Edit Report",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="close-incident"
        options={{
          headerShown: true,
          title: "Close Incident",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="close-incident-followers"
        options={{
          headerShown: true,
          title: "Select Followers",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="select-assignee"
        options={{
          headerShown: true,
          title: "Select Assignee",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="edit-incident"
        options={{
          headerShown: true,
          title: "Edit Incident",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="logs"
        options={{
          headerShown: true,
          title: "Activity Logs",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
    </Stack>
  );
}
