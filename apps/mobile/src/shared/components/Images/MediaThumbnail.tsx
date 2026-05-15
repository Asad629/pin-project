import { AntDesign, Ionicons } from "@expo/vector-icons";
import type { Media } from "@pin/contracts/entities";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import * as VideoThumbnails from "expo-video-thumbnails";
import React, { useCallback, useState } from "react";
import { StyleSheet, Text, TouchableWithoutFeedback, View } from "react-native";
import { ProgressBar } from "react-native-paper";
import {
  formatFileSize,
  isDocumentFile,
  isVideoFile,
} from "shared/utils/mediaUtils";
import { useThemeColors } from "src/hooks/useThemeColors";
import type { ColorPalette } from "src/shared/colors";
import Spinner from "../ui/Spinner";

interface MediaThumbnailProps {
  item: Media;
  index: number;
  thumbnailSize: number;
  readOnly: boolean;
  onPress: (item: Media, index: number) => void;
  onRemove?: (media: Media) => void;
}

export const ThumbnailImage = React.memo(
  ({
    uri,
    isVideo,
    isDocument,
    item,
    Colors,
  }: {
    uri: string;
    isVideo: boolean;
    isDocument: boolean;
    item: Media;
    Colors: ColorPalette;
  }) => {
    const [thumbnailUri, setThumbnailUri] = useState<string>(uri);

    if (isVideo && thumbnailUri === uri) {
      VideoThumbnails.getThumbnailAsync(uri, {
        time: 0,
      })
        .then((result) => setThumbnailUri(result.uri))
        .catch(() => setThumbnailUri(uri));
    }

    if (isDocument) {
      const fileName = item.fileName || "Uploading...";
      const fileSize = item.fileSize ? formatFileSize(item.fileSize) : "";

      return (
        <View
          style={[
            styles.thumbnailImage,
            styles.documentThumbnail,
            { backgroundColor: Colors.ui.separator },
          ]}
        >
          <Text
            style={[
              styles.documentFileName,
              { color: Colors.ui.textSecondary },
            ]}
            numberOfLines={2}
          >
            {fileName}
          </Text>
          <AntDesign
            name="file-text"
            size={24}
            color={Colors.ui.textSecondary}
          />
          {fileSize && (
            <Text
              style={[styles.documentFileSize, { color: Colors.ui.textMuted }]}
            >
              {fileSize}
            </Text>
          )}
        </View>
      );
    }

    return (
      <Image
        source={{ uri: thumbnailUri }}
        style={styles.thumbnailImage}
        contentFit="cover"
        transition={200}
      />
    );
  },
);

const MediaThumbnail = ({
  item,
  index,
  thumbnailSize,
  readOnly,
  onPress,
  onRemove,
}: MediaThumbnailProps) => {
  const Colors = useThemeColors();
  const isVideo = isVideoFile(item.url);
  const isDocument = isDocumentFile(item.url);
  const isUploading = item.status === "uploading";
  const canRemove = !readOnly && onRemove && !isUploading;

  const handlePress = useCallback(() => {
    if (!isUploading) {
      onPress(item, index);
    }
  }, [item, index, isUploading, onPress]);

  const handleLongPress = useCallback(() => {
    if (canRemove) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      onRemove?.(item);
    }
  }, [canRemove, onRemove, item]);

  const thumbnailStyle = [
    styles.thumbnail,
    { backgroundColor: Colors.ui.separator },
    isUploading && styles.disabledThumbnail,
    { width: thumbnailSize, height: thumbnailSize },
  ];

  const thumbnailContent = (
    <>
      <ThumbnailImage
        uri={item.url}
        isVideo={isVideo}
        isDocument={isDocument}
        item={item}
        Colors={Colors}
      />
      {isVideo && !isUploading && (
        <View style={styles.videoOverlay}>
          <Ionicons name="play-outline" size={24} color="#FFFFFF" />
        </View>
      )}
      {isUploading && (
        <View style={styles.loadingOverlay}>
          <Spinner size="small" color="#FFFFFF" />
        </View>
      )}
    </>
  );

  const progressBar =
    isUploading && item.progress && item.progress > 0 ? (
      <ProgressBar
        progress={item.progress}
        color={Colors.blue.medium}
        style={[
          styles.uploadProgressBar,
          { width: thumbnailSize, backgroundColor: Colors.ui.separator },
        ]}
      />
    ) : null;

  return (
    <View style={styles.thumbnailContainer}>
      <TouchableWithoutFeedback
        onPress={handlePress}
        onLongPress={handleLongPress}
        disabled={isUploading}
      >
        <View style={thumbnailStyle}>{thumbnailContent}</View>
      </TouchableWithoutFeedback>
      {progressBar}
    </View>
  );
};

const styles = StyleSheet.create({
  thumbnailContainer: {
    position: "relative",
  },
  thumbnail: {
    borderRadius: 8,
    overflow: "hidden",
  },
  disabledThumbnail: {
    opacity: 0.7,
  },
  thumbnailImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  documentThumbnail: {
    justifyContent: "space-between",
    alignItems: "center",
    padding: 8,
  },
  documentFileName: {
    fontSize: 10,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 4,
  },
  documentFileSize: {
    fontSize: 9,
    textAlign: "center",
    marginTop: 4,
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  videoOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  uploadProgressBar: {
    height: 3,
    borderRadius: 1.5,
    marginTop: 4,
  },
});

export default MediaThumbnail;
