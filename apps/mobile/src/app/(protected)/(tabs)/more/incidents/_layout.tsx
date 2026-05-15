import { Stack } from "expo-router";
import { Platform } from "react-native";

export default function IncidentsLayout() {
  const isIOS = Platform.OS === "ios";

  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{ headerShown: false, headerTitle: "" }}
      />
      <Stack.Screen
        name="searchIncidents"
        options={{
          animation: "fade_from_bottom",
          title: "Search Incidents",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
    </Stack>
  );
}
