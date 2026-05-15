import { Alert } from "react-native";

export const ErrorAlert = {
  show: (message, title = "Error", onPress) => {
    Alert.alert(
      title,
      message,
      onPress ? [{ text: "OK", onPress }] : undefined,
    );
  },
};
