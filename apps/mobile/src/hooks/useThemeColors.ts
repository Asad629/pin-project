import { useColorScheme } from "react-native";
import type { ColorPalette } from "shared/colors";
import { DarkColors, LightColors } from "shared/colors";
import { useThemePreference } from "src/stores/themeStore";

export type ColorScheme = "light" | "dark";

export function useEffectiveColorScheme(): ColorScheme {
  const preference = useThemePreference();
  const systemScheme = useColorScheme();
  if (preference === "system") {
    return systemScheme === "dark" ? "dark" : "light";
  }
  return preference;
}

export function useThemeColors(): ColorPalette {
  const scheme = useEffectiveColorScheme();
  return scheme === "dark" ? DarkColors : LightColors;
}

export function useIsDarkMode(): boolean {
  return useEffectiveColorScheme() === "dark";
}
