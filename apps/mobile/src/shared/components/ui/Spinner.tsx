import React from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";
import { useIsDarkMode, useThemeColors } from "src/hooks/useThemeColors";

interface SpinnerProps {
  text?: string;
  size?: "small" | "large";
  color?: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
  overlay?: boolean;
  overlayOpacity?: number;
  noContainer?: boolean;
}

const Spinner = ({
  text = "",
  size = "large",
  color,
  style,
  textStyle,
  overlay = false,
  overlayOpacity = 0.7,
  noContainer = false,
}: SpinnerProps) => {
  const Colors = useThemeColors();
  const isDarkMode = useIsDarkMode();

  const resolvedColor = color ?? Colors.gray.medium;

  if (noContainer) {
    return <ActivityIndicator size={size} color={resolvedColor} />;
  }

  const baseStyle = overlay
    ? {
        position: "absolute" as const,
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: "center" as const,
        alignItems: "center" as const,
        backgroundColor: isDarkMode
          ? `rgba(0, 0, 0, ${overlayOpacity})`
          : `rgba(255, 255, 255, ${overlayOpacity})`,
        zIndex: 99,
      }
    : styles.container;

  return (
    <View style={[baseStyle, style]}>
      <ActivityIndicator size={size} color={resolvedColor} />
      {text ? (
        <Text style={[styles.text, { color: Colors.gray.darker }, textStyle]}>
          {text}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 20,
  },
  text: {
    fontSize: 16,
  },
});

export default Spinner;
