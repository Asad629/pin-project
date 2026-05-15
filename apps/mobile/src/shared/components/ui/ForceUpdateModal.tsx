import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";

interface ForceUpdateModalProps {
  visible: boolean;
}

const APP_STORE_URL =
  "https://apps.apple.com/us/app/pin-pin-management/id6476941513";
const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.americandream.pinpoint";

const ForceUpdateModal = ({ visible = false }: ForceUpdateModalProps) => {
  const Colors = useThemeColors();

  const handleOpenStore = () => {
    const storeUrl = Platform.OS === "ios" ? APP_STORE_URL : PLAY_STORE_URL;
    Linking.openURL(storeUrl);
  };

  return (
    <Modal
      visible={visible}
      transparent={false}
      animationType="fade"
      onRequestClose={() => {}}
    >
      <View
        style={[styles.fullScreen, { backgroundColor: Colors.ui.background }]}
      >
        <View style={styles.container}>
          <Ionicons
            name="arrow-down-circle"
            size={64}
            color={Colors.blue.medium}
          />
          <Text style={[styles.title, { color: Colors.ui.text }]}>
            Update Required
          </Text>
          <Text style={[styles.message, { color: Colors.ui.textSecondary }]}>
            Please update to the latest version to continue using the app.
          </Text>
          <Pressable
            style={[styles.button, { backgroundColor: Colors.blue.medium }]}
            onPress={handleOpenStore}
          >
            <Text style={styles.buttonText}>Update Now</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  fullScreen: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    padding: 32,
    width: "85%",
    maxWidth: 340,
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
  },
  message: {
    fontSize: 16,
    textAlign: "center",
    lineHeight: 22,
  },
  button: {
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
});

export default ForceUpdateModal;
