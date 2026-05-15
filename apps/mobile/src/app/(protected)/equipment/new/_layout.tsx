import { Stack } from "expo-router";
import { Platform } from "react-native";

export default function NewEquipmentLayout() {
  const isIOS = Platform.OS === "ios";

  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerTransparent: isIOS,
          title: "Create Equipment",
        }}
      />
      <Stack.Screen
        name="select-type"
        options={{
          headerTransparent: isIOS,
          title: "Select Equipment Type",
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="select-manufacturer"
        options={{
          headerTransparent: isIOS,
          title: "Select Manufacturer",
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
        name="select-department"
        options={{
          headerTransparent: isIOS,
          title: "Select Department",
          headerBackButtonDisplayMode: "minimal",
        }}
      />
    </Stack>
  );
}
