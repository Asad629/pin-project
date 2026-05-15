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
          title: "Edit Inventory",
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="select-category"
        options={{
          title: "Select Category",
          headerBackButtonDisplayMode: "minimal",
        }}
      />

      <Stack.Screen
        name="select-department"
        options={{
          title: "Select Department",
          headerBackButtonDisplayMode: "minimal",
        }}
      />

      <Stack.Screen
        name="select-supplier"
        options={{
          title: "Select Supplier",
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
    </Stack>
  );
}
