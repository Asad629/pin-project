import { Stack } from "expo-router";
import { Platform } from "react-native";

export default function LocationDetailsLayout() {
  const isIOS = Platform.OS === "ios";

  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen
        name="edit"
        options={{
          headerShown: true,
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="see-location"
        options={{
          title: "",
          headerShown: true,
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="emergency-contacts"
        options={{
          headerShown: true,
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="emergency-contact-form"
        options={{
          headerShown: true,
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
          presentation: "modal",
        }}
      />
    </Stack>
  );
}
