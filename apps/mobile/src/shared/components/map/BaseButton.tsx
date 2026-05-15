import * as Haptics from "expo-haptics";
import React, { ReactNode } from "react";
import {
  Pressable,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
} from "react-native";

interface BaseButtonProps {
  children: ReactNode;
  onPress: () => void;
  disabled?: boolean;
  activeOpacity?: number;
  usePressable?: boolean;
  style?: ViewStyle;
}

function BaseButton({
  children,
  onPress,
  disabled = false,
  activeOpacity = 0.7,
  usePressable = false,
  style,
}: BaseButtonProps) {
  const handlePress = () => {
    if (!disabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };

  if (usePressable) {
    return (
      <Pressable
        onPress={handlePress}
        disabled={disabled}
        style={({ pressed }) => [
          styles.button,
          style,
          pressed && { opacity: 0.7 },
        ]}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={disabled}
      style={[styles.button, style]}
      activeOpacity={activeOpacity}
    >
      {children}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default BaseButton;
