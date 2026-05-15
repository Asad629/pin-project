import { Alert } from "react-native";

export const ConfirmationAlert = {
  show: ({
    title,
    message,
    confirmText = "Confirm",
    cancelText = "Cancel",
    onConfirm,
    onCancel,
    destructive = false,
  }) => {
    Alert.alert(title, message, [
      {
        text: cancelText,
        style: "cancel",
        onPress: onCancel,
      },
      {
        text: confirmText,
        style: destructive ? "destructive" : "default",
        onPress: onConfirm,
      },
    ]);
  },
};

export const deleteAlert = (itemName, onConfirm) => {
  ConfirmationAlert.show({
    title: `Delete ${itemName}`,
    message: `Are you sure you want to delete this ${itemName.toLowerCase()}?`,
    confirmText: "Delete",
    onConfirm,
    destructive: true,
  });
};

export const discardAlert = (onConfirm) => {
  ConfirmationAlert.show({
    title: "Discard Changes",
    message: "Are you sure you want to discard your changes?",
    confirmText: "Discard",
    onConfirm,
    destructive: true,
  });
};
