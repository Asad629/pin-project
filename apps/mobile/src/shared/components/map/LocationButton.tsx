import { FontAwesome } from "@expo/vector-icons";
import React from "react";
import { useThemeColors } from "src/hooks/useThemeColors";
import BaseButton from "./BaseButton";

interface LocationButtonProps {
  onPress: () => void;
}

function LocationButton({ onPress }: LocationButtonProps) {
  const Colors = useThemeColors();
  return (
    <BaseButton onPress={onPress} activeOpacity={0.8}>
      <FontAwesome name="location-arrow" size={20} color={Colors.ui.text} />
    </BaseButton>
  );
}

export default LocationButton;
