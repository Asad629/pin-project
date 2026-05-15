import { Stack } from "expo-router";
import { Platform } from "react-native";
import { HeaderLeft } from "shared/components";

export default function RecurringOptionsLayout() {
  const isIOS = Platform.OS === "ios";
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerTransparent: isIOS,
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: "Recurring Pin Options",
          headerLeft: () => <HeaderLeft close />,
        }}
      />
      <Stack.Screen
        name="all-instances"
        options={{
          title: "All Instances",
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="edit-schedule"
        options={{
          title: "Edit Schedule",
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="clone-series"
        options={{
          title: "Clone Series",
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="end-series"
        options={{
          title: "End Series",
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="cancel-instance"
        options={{
          title: "Cancel Instance",
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="manage-group"
        options={{
          title: "Manage Group",
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="select-location"
        options={{
          title: "Select Location",
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="select-assignee"
        options={{
          title: "Select Assignee",
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="select-equipment"
        options={{
          title: "Select Equipment",
          headerBackButtonDisplayMode: "minimal",
        }}
      />
    </Stack>
  );
}
