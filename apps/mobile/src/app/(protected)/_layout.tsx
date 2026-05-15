import { Stack } from "expo-router";
import { Platform } from "react-native";
import { HeaderLeft } from "shared/components";
import { usePendingNotificationNavigation } from "src/hooks/utils/useNotificationObserver";

export default function ProtectedLayout() {
  const isIOS = Platform.OS === "ios";
  usePendingNotificationNavigation();

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="(tabs)"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="pins"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="equipment"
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
        name="inventory"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen name="locations" />
      <Stack.Screen
        name="overview"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="notifications"
        options={{
          headerShown: true,
          headerTitle: "Notifications",
          headerLargeTitle: true,
          headerShadowVisible: false,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="overdue-list"
        options={{
          headerShown: true,
          headerShadowVisible: false,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="create-menu"
        options={{
          headerShown: true,
          presentation: "modal",
          title: "",
          headerShadowVisible: false,
          headerLeft: () => <HeaderLeft close />,
        }}
      />
      <Stack.Screen
        name="user-info"
        options={{
          presentation: "modal",
          headerShown: true,
          title: "",
          headerTransparent: isIOS,
          headerLeft: () => <HeaderLeft close />,
        }}
      />
      <Stack.Screen
        name="media-viewer/[id]"
        options={{
          headerShown: true,
          headerTitle: "",
          presentation: "fullScreenModal",
          headerBlurEffect: "dark",
          headerStyle: { backgroundColor: "rgba(0,0,0,0.4)" },
          headerTransparent: isIOS,
          headerShadowVisible: false,
          headerLeft: () => <HeaderLeft close color="white" />,
          contentStyle: { backgroundColor: "black" },
        }}
      />
      <Stack.Screen
        name="chat"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="new-chat"
        options={{
          presentation: "modal",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="series/[id]"
        options={{
          headerShown: true,
          headerTitle: "Series Details",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="series/followers-view"
        options={{
          headerShown: true,
          headerTitle: "Followers",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="series/edit-schedule"
        options={{
          headerShown: true,
          headerTitle: "Edit Schedule",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="series/clone-series"
        options={{
          headerShown: true,
          headerTitle: "Clone Series",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="series/select-location"
        options={{
          headerShown: true,
          headerTitle: "Select Location",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="series/select-assignee"
        options={{
          headerShown: true,
          headerTitle: "Select Assignee",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="series/select-equipment"
        options={{
          headerShown: true,
          headerTitle: "Select Equipment",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="series/end-series"
        options={{
          headerShown: true,
          headerTitle: "End Series",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="series/manage-group"
        options={{
          headerShown: true,
          headerTitle: "Manage Group",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="series/all-instances"
        options={{
          headerShown: true,
          headerTitle: "All Instances",
          headerTransparent: isIOS,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="groups"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="move-pins-to-group"
        options={{
          presentation: "modal",
          headerShown: true,
          headerTitle: "",
          headerShadowVisible: false,
          headerTransparent: isIOS,
          headerLeft: () => <HeaderLeft close />,
        }}
      />
    </Stack>
  );
}
