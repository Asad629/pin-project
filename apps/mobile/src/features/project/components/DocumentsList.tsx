import { Feather } from "@expo/vector-icons";
import type { Media } from "@pin/contracts/entities";
import * as Clipboard from "expo-clipboard";
import * as FileSystem from "expo-file-system/legacy";
import { useRouter } from "expo-router";
import { ComponentProps, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { ThumbnailImage } from "shared/components/Images/MediaThumbnail";
import { formatInstanceDate } from "shared/utils";
import {
  formatFileSize,
  isDocumentFile,
  isImageFile,
  isVideoFile,
} from "shared/utils/mediaUtils";
import { toast } from "sonner-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import { mixpanel } from "src/mixpanel";
import DocumentsMenu from "./DocumentsMenu";

type FeatherIconName = ComponentProps<typeof Feather>["name"];

interface DocumentsListProps {
  media: Media[];
  handleSetDocument?: (document: Media) => void;
  handleDeleteDocument?: (document: Media) => void;
}

const getIconName = (mimeType: string): FeatherIconName => {
  if (
    mimeType.includes("excel") ||
    mimeType.includes("spreadsheet") ||
    mimeType.includes("csv")
  ) {
    return "grid";
  }
  if (mimeType.startsWith("image/")) {
    return "image";
  }
  if (mimeType.startsWith("video/")) {
    return "video";
  }
  return "file-text";
};

const getTypeLabel = (mimeType: string) => {
  if (
    mimeType.includes("excel") ||
    mimeType.includes("spreadsheet") ||
    mimeType.includes("csv")
  ) {
    return "Sheet";
  }
  if (mimeType.startsWith("image/")) {
    return "Image";
  }
  if (mimeType.startsWith("video/")) {
    return "Video";
  }
  if (mimeType === "application/pdf") {
    return "PDF";
  }
  return "File";
};

const DocumentsList = ({
  media,
  handleSetDocument,
  handleDeleteDocument,
}: DocumentsListProps) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const Colors = useThemeColors();
  const router = useRouter();

  const downloadToUserFolder = async (url: string, fileName: string) => {
    const permissions =
      await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
    if (!permissions.granted) {
      return;
    }

    const directoryUri = permissions.directoryUri;
    const tempUri = `${FileSystem.cacheDirectory ?? ""}${fileName}`;

    try {
      await FileSystem.downloadAsync(url, tempUri);
      const fileBase64 = await FileSystem.readAsStringAsync(tempUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      const newFileUri = await FileSystem.StorageAccessFramework.createFileAsync(
        directoryUri,
        fileName,
        "application/octet-stream",
      );
      await FileSystem.writeAsStringAsync(newFileUri, fileBase64, {
        encoding: FileSystem.EncodingType.Base64,
      });
      toast.success("File saved");
    } finally {
      await FileSystem.deleteAsync(tempUri, { idempotent: true });
    }
  };

  const handleActionSelected = async (action: string, mediaId: string) => {
    switch (action) {
      case "view":
        router.push({
          pathname: "/(protected)/media-viewer/[id]",
          params: {
            id: mediaId,
            mediaItems: JSON.stringify(media),
          },
        });
        break;

      case "share": {
        const document = media.find((m) => m.id === mediaId);
        if (document?.url) {
          await Clipboard.setStringAsync(document.url);
          toast.success("Link copied to clipboard");
        }
        break;
      }

      case "manage": {
        const mediaItem = media.find((m) => m.id === mediaId);
        if (mediaItem) handleSetDocument?.(mediaItem);
        break;
      }

      case "download": {
        const document = media.find((m) => m.id === mediaId);
        if (document) {
          await downloadToUserFolder(document.url, document.fileName);
        }
        break;
      }
    }
  };

  const handleDelete = async (document: Media) => {
    try {
      setIsDeleting(true);
      await handleDeleteDocument?.(document);
      toast.success("Document deleted successfully");
    } catch (error) {
      mixpanel.track("Error deleting project document", {
        id: document.id,
        error,
      });
      toast.error("Error deleting document");
    } finally {
      setIsDeleting(false);
    }
  };

  const handlePressMedia = (item: Media) => {
    if (isDeleting) return;

    const isViewable =
      item.mimeType.includes("image") ||
      item.mimeType.includes("video") ||
      item.mimeType === "application/pdf";

    if (isViewable) {
      router.push({
        pathname: "/(protected)/media-viewer/[id]",
        params: {
          id: item.id,
          mediaItems: JSON.stringify(media),
        },
      });
    }
  };

  return (
    <View style={styles.container}>
      {media?.map((item) => {
        const isImage = isImageFile(item.url);
        const isVideo = isVideoFile(item.url);
        const isDocument = isDocumentFile(item.url);

        return (
          <View
            key={item.id}
            style={[
              styles.content,
              {
                backgroundColor: Colors.ui.card,
                borderColor: Colors.ui.border,
              },
            ]}
          >
            <TouchableOpacity
              style={styles.pressableContainer}
              onPress={() => handlePressMedia(item)}
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.icon,
                  {
                    backgroundColor:
                      isImage || isVideo
                        ? Colors.gray.lightest
                        : Colors.blue.lightest,
                    borderColor: Colors.ui.border,
                  },
                ]}
              >
                {isImage || isVideo ? (
                  <ThumbnailImage
                    uri={item.url}
                    isVideo={isVideo}
                    isDocument={isDocument}
                    item={item}
                    Colors={Colors}
                  />
                ) : (
                  <Feather
                    size={24}
                    name={getIconName(item.mimeType)}
                    color={Colors.blue.dark}
                  />
                )}
              </View>

              <View style={styles.fileContainer}>
                <View style={styles.fileHeader}>
                  <Text
                    style={[styles.fileName, { color: Colors.ui.text }]}
                    ellipsizeMode="tail"
                    numberOfLines={1}
                  >
                    {item.fileName}
                  </Text>
                </View>
                <View style={styles.metaRow}>
                  <Text
                    style={[
                      styles.fileInfo,
                      { color: Colors.ui.textSecondary },
                    ]}
                  >
                    {formatFileSize(item.fileSize)}
                  </Text>
                  <View
                    style={[
                      styles.typeBadge,
                      {
                        backgroundColor: Colors.gray.lightest,
                        borderColor: Colors.ui.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.typeBadgeText,
                        { color: Colors.ui.textSecondary },
                      ]}
                    >
                      {getTypeLabel(item.mimeType)}
                    </Text>
                  </View>
                </View>
                <Text
                  style={[styles.fileMeta, { color: Colors.ui.textSecondary }]}
                >
                  {item.uploadedBy.firstName}{" "}
                  {item.uploadedBy.lastName.charAt(0)}. added{" "}
                  {formatInstanceDate(item.uploadedAt)}
                </Text>
              </View>
            </TouchableOpacity>

            <View style={styles.menu}>
              <DocumentsMenu
                document={item}
                trigger={
                  <TouchableOpacity
                    disabled={isDeleting}
                    activeOpacity={0.7}
                    style={[
                      styles.menuButton,
                      {
                        backgroundColor: Colors.gray.lightest,
                        borderColor: Colors.ui.border,
                      },
                    ]}
                  >
                    <Feather
                      name="more-horizontal"
                      size={18}
                      color={Colors.ui.text}
                    />
                  </TouchableOpacity>
                }
                onOptionSelect={(action) =>
                  handleActionSelected(action, item.id)
                }
                onDeleteDocument={() => handleDelete(item)}
                disabled={isDeleting}
                canEdit={item.role === "Owner"}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  content: {
    flexDirection: "row",
    borderRadius: 18,
    padding: 12,
    gap: 10,
    borderWidth: 1,
    alignItems: "center",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.04,
    shadowRadius: 14,
    elevation: 2,
  },
  pressableContainer: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    flex: 1,
  },
  icon: {
    justifyContent: "center",
    padding: 2,
    height: 48,
    width: 48,
    borderRadius: 14,
    alignItems: "center",
    borderWidth: 1,
  },
  fileContainer: {
    gap: 3,
    flex: 1,
  },
  fileHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  fileName: {
    fontWeight: "700",
    flex: 1,
    fontSize: 14,
  },
  typeBadge: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: "600",
  },
  fileInfo: {
    fontSize: 12,
    fontWeight: "600",
  },
  fileMeta: {
    fontSize: 12,
    lineHeight: 17,
  },
  menu: {
    marginLeft: "auto",
  },
  menuButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default DocumentsList;
