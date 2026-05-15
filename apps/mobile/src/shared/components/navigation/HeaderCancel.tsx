import { useRouter } from "expo-router";
import React from "react";
import { Text, TouchableOpacity } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface HeaderCancelProps {
  onPress?: () => void;
  text?: string;
  color?: string;
  fontSize?: number;
}

export function HeaderCancel({
  onPress,
  text = "Cancel",
  color,
  fontSize = 17,
}: HeaderCancelProps) {
  const router = useRouter();
  const Colors = useThemeColors();

  const resolvedColor = color ?? Colors.blue.medium;

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.back();
    }
  };

  return (
    <TouchableOpacity onPress={handlePress}>
      <Text style={{ fontSize, color: resolvedColor }}>{text}</Text>
    </TouchableOpacity>
  );
}

export default HeaderCancel;
