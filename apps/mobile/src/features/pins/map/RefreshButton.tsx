import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { Spinner } from "shared/components";
import BaseButton from "shared/components/map/BaseButton";
import { useThemeColors } from "src/hooks/useThemeColors";

interface RefreshButtonProps {
  onPress: () => void;
  loading?: boolean;
}

const RefreshButton = ({ onPress, loading = false }: RefreshButtonProps) => {
  const Colors = useThemeColors();
  return (
    <BaseButton onPress={onPress} disabled={loading}>
      {loading ? (
        <Spinner size="small" color={Colors.ui.textSecondary} noContainer />
      ) : (
        <MaterialIcons
          name="refresh"
          size={24}
          color={loading ? Colors.ui.textMuted : Colors.ui.text}
        />
      )}
    </BaseButton>
  );
};

export default RefreshButton;
