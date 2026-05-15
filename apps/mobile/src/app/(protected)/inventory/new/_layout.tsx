import { Stack } from "expo-router";
import { useMemo } from "react";
import { Platform } from "react-native";
import type { ColorPalette } from "shared/colors";
import { useThemeColors } from "src/hooks/useThemeColors";

export default function NewInventoryLayout() {
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);
  const isIOS = Platform.OS === "ios";

  return (
    <Stack
      screenOptions={{
        headerTintColor: colors.orange.medium,
        headerTitleStyle: dynamicStyles.headerTitle,
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          headerTransparent: isIOS,
          title: "Create Inventory",
        }}
      />

      <Stack.Screen
        name="select-category"
        options={{
          headerTransparent: isIOS,
          title: "Select Category",
          headerBackButtonDisplayMode: "minimal",
        }}
      />

      <Stack.Screen
        name="select-supplier"
        options={{
          headerTransparent: isIOS,
          title: "Select Supplier",
          headerBackButtonDisplayMode: "minimal",
        }}
      />

      <Stack.Screen
        name="select-equipment"
        options={{
          headerTransparent: isIOS,
          title: "Select Equipment",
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

const createStyles = (colors: ColorPalette) => ({
  headerTitle: {
    color: colors.gray.darkest,
  },
});
