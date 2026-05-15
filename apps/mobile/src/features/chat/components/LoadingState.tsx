import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

type Props = {
  message: string;
};

export function LoadingState({ message }: Props) {
  const themeColors = useThemeColors();
  return (
    <View
      style={[
        styles.centerContainer,
        { backgroundColor: themeColors.ui.background },
      ]}
    >
      <ActivityIndicator size="large" color={themeColors.blue.medium} />
      <Text
        style={[styles.statusText, { color: themeColors.ui.textSecondary }]}
      >
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  statusText: {
    marginTop: 12,
    fontSize: 14,
    textAlign: "center",
  },
});

export default LoadingState;
