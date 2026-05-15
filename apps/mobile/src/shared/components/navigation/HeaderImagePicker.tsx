import { Feather } from "@expo/vector-icons";
import React, { useMemo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { ColorPalette } from "shared/colors";
import { useThemeColors } from "src/hooks/useThemeColors";
import MediaMenu from "../Menus/MediaMenu";

interface HeaderImagePickerProps {
  onPickMedia: () => void;
  onTakeMedia: () => void;
  onRecordVideo?: () => void;
  imageCount: number;
  maxImages: number;
  showVideoOptions?: boolean;
}

const HeaderImagePicker = ({
  onPickMedia,
  onTakeMedia,
  onRecordVideo,
  imageCount,
  maxImages,
  showVideoOptions = false,
}: HeaderImagePickerProps) => {
  const colors = useThemeColors();
  const dynamicStyles = useMemo(() => createStyles(colors), [colors]);

  return (
    <MediaMenu
      onPickMedia={onPickMedia}
      onTakeMedia={onTakeMedia}
      onRecordVideo={onRecordVideo}
      showVideoOptions={showVideoOptions}
      disabled={imageCount >= maxImages}
      trigger={
        <TouchableOpacity style={styles.attachButton}>
          <Feather name="paperclip" size={20} color={colors.gray.dark} />
          {imageCount > 0 && (
            <View style={dynamicStyles.headerBadge}>
              <Text style={styles.headerBadgeText}>{imageCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      }
    />
  );
};

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    headerBadge: {
      position: "absolute",
      top: 2,
      right: 2,
      backgroundColor: colors.blue.medium,
      borderRadius: 8,
      minWidth: 16,
      height: 16,
      justifyContent: "center",
      alignItems: "center",
      borderWidth: 1,
      borderColor: "white",
    },
  });

const styles = StyleSheet.create({
  attachButton: {
    position: "relative",
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  headerBadgeText: {
    color: "white",
    fontSize: 10,
    fontWeight: "600",
  },
});

export default HeaderImagePicker;
