import { Stack } from "expo-router";
import { Platform } from "react-native";
import { HeaderLeft } from "shared/components";

export default function PinGroupsLayout() {
  const isIOS = Platform.OS === "ios";
  return (
    <Stack>
      <Stack.Screen
        name="[id]"
        options={{
          headerShown: true,
          headerTitle: "",
          headerShadowVisible: false,
          headerLeft: () => <HeaderLeft />,
        }}
      />
      <Stack.Screen
        name="edit"
        options={{
          headerTransparent: isIOS,
          headerShown: true,
          headerTitle: "Edit Group",
          headerShadowVisible: false,
          headerLeft: () => <HeaderLeft />,
        }}
      />
    </Stack>
  );
}
