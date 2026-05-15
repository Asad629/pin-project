import { Ionicons } from "@expo/vector-icons";
import { Zoomable } from "@likashefqet/react-native-image-zoom";
import { Image } from "expo-image";
import React from "react";
import {
  ActivityIndicator,
  Dimensions,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

interface ProfilePictureViewerProps {
  visible: boolean;
  imageUrl: string;
  isUploading?: boolean;
  onClose: () => void;
  onChangePhoto?: () => void;
  onRemovePhoto?: () => void;
}

const ProfilePictureViewer = ({
  visible,
  imageUrl,
  isUploading,
  onClose,
  onChangePhoto,
  onRemovePhoto,
}: ProfilePictureViewerProps) => {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      animationType="fade"
      presentationStyle="fullScreen"
      statusBarTranslucent
    >
      <View style={styles.container}>
        <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
          <Pressable onPress={onClose} style={styles.closeButton} hitSlop={8}>
            <Ionicons name="close" size={28} color="white" />
          </Pressable>
        </View>

        <View style={styles.imageWrapper}>
          <Zoomable
            minScale={1}
            maxScale={3}
            doubleTapScale={2}
            isSingleTapEnabled
            isDoubleTapEnabled
            isPanEnabled
            isPinchEnabled
            style={styles.zoomable}
          >
            <Image
              source={{ uri: imageUrl }}
              style={styles.image}
              contentFit="contain"
              transition={200}
            />
          </Zoomable>
        </View>

        {(onChangePhoto || onRemovePhoto) && (
          <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
            {isUploading ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <View style={styles.actions}>
                {onChangePhoto && (
                  <Pressable
                    onPress={onChangePhoto}
                    style={styles.actionButton}
                  >
                    <Ionicons name="camera-outline" size={22} color="white" />
                    <Text style={styles.actionText}>Change</Text>
                  </Pressable>
                )}
                {onRemovePhoto && (
                  <Pressable
                    onPress={onRemovePhoto}
                    style={styles.actionButton}
                  >
                    <Ionicons name="trash-outline" size={22} color="#FF6B6B" />
                    <Text style={[styles.actionText, styles.removeText]}>
                      Remove
                    </Text>
                  </Pressable>
                )}
              </View>
            )}
          </View>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "black",
  },
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: "row",
    justifyContent: "flex-start",
    paddingHorizontal: 16,
    paddingBottom: 8,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  closeButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  imageWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  zoomable: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    width: screenWidth,
    height: screenHeight,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    paddingTop: 16,
    paddingHorizontal: 24,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 40,
  },
  actionButton: {
    alignItems: "center",
    gap: 4,
  },
  actionText: {
    color: "white",
    fontSize: 13,
    fontWeight: "500",
  },
  removeText: {
    color: "#FF6B6B",
  },
});

export default ProfilePictureViewer;
