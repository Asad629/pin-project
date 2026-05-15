import { Feather } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { ColorPalette } from "shared/colors";
import { useThemeColors } from "src/hooks/useThemeColors";

type Props = {
  onRetry: () => void;
};

export function ConnectionError({ onRetry }: Props) {
  const themeColors = useThemeColors();
  const styles = createStyles(themeColors);
  return (
    <View
      style={[
        styles.centerContainer,
        { backgroundColor: themeColors.ui.background },
      ]}
    >
      <Feather name="wifi-off" size={48} color={themeColors.ui.textSecondary} />
      <Text style={[styles.errorText, { color: themeColors.ui.text }]}>
        Unable to connect to chat
      </Text>
      <Text
        style={[styles.errorSubtext, { color: themeColors.ui.textSecondary }]}
      >
        Please check your connection and try again
      </Text>
      <Pressable style={styles.retryButton} onPress={onRetry}>
        <Text style={styles.retryButtonText}>Tap to retry</Text>
      </Pressable>
    </View>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    centerContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 40,
    },
    errorText: {
      marginTop: 16,
      fontSize: 16,
      textAlign: "center",
      fontWeight: "500",
    },
    errorSubtext: {
      marginTop: 8,
      fontSize: 14,
      textAlign: "center",
    },
    retryButton: {
      marginTop: 20,
      paddingHorizontal: 24,
      paddingVertical: 12,
      backgroundColor: colors.blue.medium,
      borderRadius: 8,
    },
    retryButtonText: {
      color: "white",
      fontSize: 16,
      fontWeight: "600",
    },
  });

export default ConnectionError;
