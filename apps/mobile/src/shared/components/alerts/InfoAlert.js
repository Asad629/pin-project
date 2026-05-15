import { Alert } from "react-native";

export const InfoAlert = {
  show: (message, title = "Info", onPress) => {
    Alert.alert(
      title,
      message,
      onPress ? [{ text: "OK", onPress }] : undefined,
    );
  },
};

export const simpleAlert = (message) => {
  alert(message);
};
