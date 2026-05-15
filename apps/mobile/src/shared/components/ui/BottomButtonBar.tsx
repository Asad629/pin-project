import React from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

type ButtonVariant = "primary" | "destructive" | "success" | "danger";

interface BottomButtonBarProps {
  cancelText?: string;
  confirmText: string;
  onCancel: () => void;
  onConfirm: () => void;
  confirmDisabled?: boolean;
  cancelDisabled?: boolean;
  isLoading?: boolean;
  variant?: ButtonVariant;
}

export default function BottomButtonBar({
  cancelText = "Cancel",
  confirmText,
  onCancel,
  onConfirm,
  confirmDisabled = false,
  cancelDisabled = false,
  isLoading = false,
  variant = "primary",
}: BottomButtonBarProps) {
  const Colors = useThemeColors();
  const isDisabled = confirmDisabled || isLoading;

  const variantColors: Record<ButtonVariant, string> = {
    primary: Colors.blue.medium,
    destructive: Colors.red.medium,
    success: Colors.green.medium,
    danger: Colors.red.medium,
  };

  const confirmColor = variantColors[variant];

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: Colors.ui.card,
          borderTopColor: Colors.ui.separator,
        },
      ]}
    >
      <TouchableOpacity
        style={[styles.cancelButton, { backgroundColor: Colors.ui.card }]}
        onPress={onCancel}
        disabled={cancelDisabled || isLoading}
      >
        <Text style={[styles.cancelButtonText, { color: Colors.ui.text }]}>
          {cancelText}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          styles.confirmButton,
          { backgroundColor: confirmColor },
          isDisabled && { backgroundColor: Colors.ui.separator },
        ]}
        onPress={onConfirm}
        disabled={isDisabled}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <Text
            style={[
              styles.confirmButtonText,
              isDisabled && { color: Colors.ui.textSecondary },
            ]}
          >
            {confirmText}
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingBottom: 28,
    borderTopWidth: 1,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: "600",
  },
  confirmButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
