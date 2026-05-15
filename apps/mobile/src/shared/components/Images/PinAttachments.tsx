import { useActionSheet } from "@expo/react-native-action-sheet";
import { Feather } from "@expo/vector-icons";
import type { Media } from "@pin/contracts/entities";
import { useMediaManager } from "hooks/shared";
import React, { useCallback, useEffect } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MediaGallery from "shared/components/Images/MediaGallery";
import MediaMenu from "shared/components/Menus/MediaMenu";
import { ConfirmationAlert } from "shared/components/alerts/ConfirmationAlert";
import CollapsibleSection from "shared/components/ui/CollapsibleSection";
import { useThemeColors } from "src/hooks/useThemeColors";

interface PinAttachmentsProps {
  media?: Media[];
  onUploadComplete?: (newMedia: Media[]) => void;
  onRemove?: (removedMedia: Media) => void;
  readonly?: boolean;
  skipConfirmation?: boolean;
  maxFiles?: number;
  onUploadingChange?: (isUploading: boolean) => void;
  noContainer?: boolean;
  showDocumentOption?: boolean;
}

const PinAttachments = ({
  media = [],
  onUploadComplete,
  onRemove,
  readonly = false,
  skipConfirmation = false,
  maxFiles,
  onUploadingChange,
  noContainer = false,
  showDocumentOption = false,
}: PinAttachmentsProps) => {
  const Colors = useThemeColors();
  const { showActionSheetWithOptions } = useActionSheet();

  const mediaManager = useMediaManager({
    existingMedia: media,
    maxFiles,
    onUploadComplete: (newMedia) => {
      onUploadComplete?.(newMedia);
    },
    onRemove: (removedMedia) => {
      onRemove?.(removedMedia);
    },
  });

  useEffect(() => {
    onUploadingChange?.(mediaManager.isUploading);
  }, [mediaManager.isUploading, onUploadingChange]);

  const handleRemoveMedia = useCallback(
    (media: Media) => {
      const options = ["Delete", "Cancel"];
      const destructiveButtonIndex = 0;
      const cancelButtonIndex = 1;

      showActionSheetWithOptions(
        {
          options,
          cancelButtonIndex,
          destructiveButtonIndex,
          title: "Photo Options",
        },
        (buttonIndex) => {
          if (buttonIndex === 0) {
            if (skipConfirmation) {
              mediaManager.remove(media);
            } else {
              ConfirmationAlert.show({
                title: "Delete Photo",
                message: "Are you sure you want to remove this photo?",
                confirmText: "Remove",
                onConfirm: () => mediaManager.remove(media),
                onCancel: () => {},
                destructive: true,
              });
            }
          }
        },
      );
    },
    [mediaManager, skipConfirmation, showActionSheetWithOptions],
  );

  const content = (
    <>
      <MediaGallery
        mediaItems={mediaManager.mediaItems}
        onRemove={handleRemoveMedia}
        style={styles.imagesContainer}
        readOnly={readonly}
      />

      {!readonly && (
        <View style={styles.addButtonContainer}>
          <MediaMenu
            onPickMedia={mediaManager.addFromGallery}
            onTakeMedia={mediaManager.addFromCamera}
            onRecordVideo={mediaManager.recordVideo}
            onPickDocument={mediaManager.addDocument}
            showVideoOptions={true}
            showDocumentOption={showDocumentOption}
            disabled={mediaManager.isUploading}
            trigger={
              <TouchableOpacity
                style={[
                  styles.addAttachmentButton,
                  { borderColor: Colors.ui.border },
                ]}
                disabled={mediaManager.isUploading}
              >
                <Feather
                  name="plus"
                  size={14}
                  color={
                    mediaManager.isUploading
                      ? Colors.ui.separator
                      : Colors.ui.textMuted
                  }
                />
                <Text
                  style={[
                    styles.addAttachmentText,
                    { color: Colors.ui.textSecondary },
                    mediaManager.isUploading && { color: Colors.ui.separator },
                  ]}
                >
                  Add attachment
                </Text>
              </TouchableOpacity>
            }
          />
        </View>
      )}
    </>
  );

  if (noContainer) {
    return <View>{content}</View>;
  }

  return (
    <CollapsibleSection
      title="Attachments"
      count={mediaManager.mediaItems.length}
    >
      {content}
    </CollapsibleSection>
  );
};

const styles = StyleSheet.create({
  imagesContainer: {
    paddingTop: 4,
    paddingBottom: 8,
  },
  addButtonContainer: {
    marginTop: 8,
    alignItems: "flex-start",
  },
  addAttachmentButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
  },
  addAttachmentText: {
    fontSize: 13,
    fontWeight: "500",
  },
});

export default PinAttachments;
