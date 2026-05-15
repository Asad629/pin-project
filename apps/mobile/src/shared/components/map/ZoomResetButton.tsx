import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { useThemeColors } from "src/hooks/useThemeColors";
import BaseButton from "./BaseButton";

interface ZoomResetButtonProps {
  onPress: () => void;
}

const ZoomResetButton = ({ onPress }: ZoomResetButtonProps) => {
  const Colors = useThemeColors();
  return (
    <BaseButton onPress={onPress}>
      <MaterialIcons name="zoom-out-map" size={24} color={Colors.ui.text} />
    </BaseButton>
  );
};

export default ZoomResetButton;
