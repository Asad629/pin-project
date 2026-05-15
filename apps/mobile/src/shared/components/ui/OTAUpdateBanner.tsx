import * as Updates from "expo-updates";
import { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeColors } from "src/hooks/useThemeColors";
import { useOTAUpdateState } from "src/stores";

const OTAUpdateBanner = () => {
  const insets = useSafeAreaInsets();
  const { visible } = useOTAUpdateState();
  const [isUpdating, setIsUpdating] = useState(false);
  const Colors = useThemeColors();

  const handleUpdate = async () => {
    if (isUpdating) return;
    setIsUpdating(true);

    try {
      await Updates.reloadAsync();
    } catch (error) {
      console.error("[OTA] Error reloading app:", error);
      setIsUpdating(false);
    }
  };

  if (!visible && !isUpdating) return null;

  if (isUpdating) {
    return (
      <Modal visible transparent animationType="fade">
        <View
          style={[
            styles.loadingOverlay,
            { backgroundColor: Colors.ui.background },
          ]}
        >
          <ActivityIndicator size="small" color={Colors.ui.textMuted} />
        </View>
      </Modal>
    );
  }

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + 8, backgroundColor: Colors.blue.midnight },
      ]}
    >
      <Text style={styles.messageText}>
        Update to get the latest version of the app.
      </Text>
      <TouchableOpacity
        accessibilityRole="button"
        style={[styles.button, { backgroundColor: Colors.blue.medium }]}
        onPress={handleUpdate}
        activeOpacity={0.8}
      >
        <Text style={styles.buttonText}>Update now</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    elevation: 1000,
    paddingHorizontal: 16,
    paddingBottom: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  messageText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 20,
    flex: 1,
    marginRight: 24,
  },
  button: {
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
  loadingOverlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default OTAUpdateBanner;
