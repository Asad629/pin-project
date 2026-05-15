import { ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeColors } from "src/hooks/useThemeColors";

interface FloatingActionButtonProps {
  onPress: () => void;
  icon: ReactNode;
  label?: string;
  disabled?: boolean;
  isLoading?: boolean;
  backgroundColor?: string;
  textColor?: string;
  spinnerColor?: string;
}

function FloatingActionButton({
  onPress,
  icon,
  label,
  disabled = false,
  isLoading = false,
  backgroundColor,
  textColor = "white",
  spinnerColor = "white",
}: FloatingActionButtonProps) {
  const Colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const resolvedBg = backgroundColor ?? Colors.green.medium;

  const bottomPosition = Math.max(insets.bottom, 16);

  const isDisabled = disabled || isLoading;

  return (
    <Pressable
      style={[
        styles.fab,
        { bottom: bottomPosition },
        isDisabled && styles.disabled,
      ]}
      onPress={onPress}
      disabled={isDisabled}
    >
      <View
        style={[
          styles.content,
          { backgroundColor: disabled ? Colors.ui.textMuted : resolvedBg },
        ]}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color={spinnerColor} />
        ) : (
          <>
            {icon}
            {label && (
              <Text style={[styles.label, { color: textColor }]}>{label}</Text>
            )}
          </>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    left: 32,
    right: 32,
    zIndex: 100,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 14,
    gap: 10,
    borderRadius: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
  },
  disabled: {
    opacity: 0.6,
  },
});

export default FloatingActionButton;
