import { Stack } from "expo-router";
import { Platform } from "react-native";
import { HeaderLeft } from "shared/components";

const isIOS = Platform.OS === "ios";

export default function MoreLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerShown: true,
          headerLargeTitle: true,
          headerTitle: "More",
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="account"
        options={{
          headerTitle: "My Profile",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="dnd-schedule"
        options={{
          headerTitle: "Do Not Disturb",
          headerShadowVisible: false,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="theme"
        options={{
          presentation: "modal",
          headerTitle: "Theme",
          headerShadowVisible: false,
          headerLeft: () => <HeaderLeft close />,
        }}
      />
      <Stack.Screen
        name="analytics"
        options={{
          headerLargeTitle: true,
          headerTitle: "Analytics",
          headerShadowVisible: false,
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="locations"
        options={{
          headerLargeTitle: true,
          headerTitle: "Locations",
          headerShadowVisible: false,
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="searchLocations"
        options={{
          title: "Search Locations",
          animation: "fade_from_bottom",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="equipment"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="inventory"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="incidents"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="recurring-pins"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
}
