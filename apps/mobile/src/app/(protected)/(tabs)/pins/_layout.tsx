import { Stack } from "expo-router";
import { Platform } from "react-native";

export default function PinsLayout() {
  const isIOS = Platform.OS === "ios";

  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{ headerShown: false, headerTitle: "" }}
      />
      <Stack.Screen
        name="searchPins"
        options={{
          animation: "fade_from_bottom",
          title: "Search Pins",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
    </Stack>
  );
}
