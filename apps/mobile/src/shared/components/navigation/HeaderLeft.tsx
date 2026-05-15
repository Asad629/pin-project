import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Platform, StyleSheet, TouchableOpacity } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface HeaderLeftProps {
  onPress?: () => void;
  color?: string;
  size?: number;
  close?: boolean;
}

export function HeaderLeft({
  onPress,
  color,
  size = 32,
  close = false,
}: HeaderLeftProps) {
  const router = useRouter();
  const Colors = useThemeColors();
  const iconColor = color ?? Colors.ui.text;

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.back();
    }
  };

  const iconName = close ? "close" : "chevron-back-outline";

  return (
    <TouchableOpacity onPress={handlePress}>
      <Ionicons
        name={iconName}
        size={size}
        color={iconColor}
        style={styles.headerLeft}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  headerLeft: {
    paddingRight: Platform.OS === "android" ? 8 : 0,
  },
});

export default HeaderLeft;
