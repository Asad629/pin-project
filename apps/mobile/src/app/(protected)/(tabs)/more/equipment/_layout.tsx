import { Stack } from "expo-router";
import { Platform } from "react-native";

const isIOS = Platform.OS === "ios";

export default function EquipmentLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen
        name="searchEquipment"
        options={{
          title: "Search Equipment",
          animation: "fade_from_bottom",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
    </Stack>
  );
}
