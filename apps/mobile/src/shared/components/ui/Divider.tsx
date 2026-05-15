import React from "react";
import { StyleSheet, View } from "react-native";
import { useIsDarkMode, useThemeColors } from "src/hooks/useThemeColors";

export default function Divider() {
  const Colors = useThemeColors();
  const isDark = useIsDarkMode();
  return (
    <View
      style={[
        styles.divider,
        {
          backgroundColor: Colors.ui.separator,
          height: isDark ? 1 : StyleSheet.hairlineWidth,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  divider: {},
});
