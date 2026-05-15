import { Stack } from "expo-router";
import { Platform } from "react-native";

export default function EquipmentDetailsLayout() {
  const isIOS = Platform.OS === "ios";

  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="edit-details"
        options={{
          headerTransparent: isIOS,
          title: "Edit Equipment",
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen name="select-type" />
      <Stack.Screen
        name="select-manufacturer"
        options={{ headerBackButtonDisplayMode: "minimal" }}
      />
      <Stack.Screen
        name="select-department"
        options={{
          title: "Select Department",
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="see-location"
        options={{
          title: "",
          headerTransparent: isIOS,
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
        name="logs"
        options={{
          headerTransparent: isIOS,
          title: "Activity Log",
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="change-condition"
        options={{
          presentation: "modal",
          title: "Change Condition",
          headerBackButtonDisplayMode: "minimal",
          headerShadowVisible: false,
        }}
      />
    </Stack>
  );
}
