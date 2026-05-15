import type { Media } from "@pin/contracts/entities";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { useCallback, useState } from "react";
import { PermissionsAndroid, Platform } from "react-native";
import {
  deleteMedia,
  saveMediaRecords,
  uploadMedia,
} from "services/mediaUpload";
import { ErrorAlert } from "shared/components/alerts";

interface UploadFile {
  uri: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
}

interface UseMediaManagerParams {
  existingMedia?: Media[];
  maxFiles?: number;
  allowMultiple?: boolean;
  onUploadComplete?: (newMedia: Media[]) => void;
  onUploadError?: (error: Error) => void;
  onRemove?: (removedMedia: Media) => void;
}

interface UseMediaManagerReturn {
  mediaItems: Media[];
  isUploading: boolean;
  addFromGallery: () => Promise<void>;
  addFromCamera: () => Promise<void>;
  recordVideo: () => Promise<void>;
  addDocument: () => Promise<void>;
  remove: (media: Media) => Promise<void>;
}

const useMediaManager = ({
  existingMedia = [],
  maxFiles,
  allowMultiple,
  onUploadComplete,
  onUploadError,
  onRemove,
}: UseMediaManagerParams = {}): UseMediaManagerReturn => {
  const [uploadingMedia, setUploadingMedia] = useState<Media[]>([]);

  // Combined media: uploading first (most recent), then existing
  const mediaItems = [...uploadingMedia, ...existingMedia];
  const isUploading = uploadingMedia.some(
    (media) => media.status === "uploading",
  );

  const requestPermission = async (
    permissionFunction: () => Promise<
      | ImagePicker.MediaLibraryPermissionResponse
      | ImagePicker.CameraPermissionResponse
    >,
  ): Promise<boolean> => {
    const { status } = await permissionFunction();
    if (status !== "granted") {
      ErrorAlert.show("Sorry, we need permissions to make this work!");
      return false;
    }
    return true;
  };

  const uploadFiles = useCallback(
    async (files: UploadFile[]) => {
      if (maxFiles) {
        const currentCount = mediaItems.length;
        if (currentCount + files.length > maxFiles) {
          ErrorAlert.show(`You can only add up to ${maxFiles} files`);
          return;
        }
      }

      // Create temporary Media objects for uploading state
      const tempMedia: Media[] = files.map((file) => ({
        url: file.uri,
        status: "uploading" as const,
        progress: 0,
        fileName: file.fileName,
        fileSize: file.fileSize,
        mimeType: file.mimeType,
      }));

      setUploadingMedia((prev) => [...prev, ...tempMedia]);

      try {
        const handleProgress = (uri: string, progress: number) => {
          setUploadingMedia((prev) =>
            prev.map((media) =>
              media.url === uri ? { ...media, progress } : media,
            ),
          );
        };

        // Upload to storage
        const uploadedFiles = await uploadMedia(
          files.map((file) => ({
            uri: file.uri,
            name: file.fileName,
            size: file.fileSize,
            mimeType: file.mimeType,
          })),
          handleProgress,
        );

        // Save to database and get full Media objects
        const savedMedia = await saveMediaRecords(uploadedFiles);

        // Remove from uploading state
        setUploadingMedia((prev) =>
          prev.filter(
            (media) => !tempMedia.find((temp) => temp.url === media.url),
          ),
        );

        // Notify parent with the new uploaded media
        onUploadComplete?.(savedMedia);
      } catch (error) {
        console.error("Upload failed:", error);

        // Remove failed uploads
        setUploadingMedia((prev) =>
          prev.filter(
            (media) => !tempMedia.find((temp) => temp.url === media.url),
          ),
        );

        onUploadError?.(error as Error);
      }
    },
    [maxFiles, mediaItems.length, onUploadComplete, onUploadError],
  );

  const addFromGallery = useCallback(async () => {
    const hasPermission = await requestPermission(
      ImagePicker.requestMediaLibraryPermissionsAsync,
    );
    if (!hasPermission) return;

    const remainingSlots = maxFiles ? maxFiles - mediaItems.length : undefined;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images", "videos"],
      allowsMultipleSelection: true,
      ...(remainingSlots !== undefined && { selectionLimit: remainingSlots }),
      quality: 1,
    });

    if (!result.canceled && result.assets) {
      const files = result.assets.map((asset) => ({
        uri: asset.uri,
        fileName: asset.fileName,
        fileSize: asset.fileSize,
        mimeType: asset.mimeType,
      }));
      await uploadFiles(files);
    }
  }, [maxFiles, mediaItems.length, uploadFiles]);

  const addFromCamera = useCallback(async () => {
    if (maxFiles && mediaItems.length >= maxFiles) {
      ErrorAlert.show(`You can only add up to ${maxFiles} files`);
      return;
    }

    // Request camera permission
    const hasCameraPermission = await requestPermission(
      ImagePicker.requestCameraPermissionsAsync,
    );
    if (!hasCameraPermission) return;

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      quality: 1,
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      await uploadFiles([
        {
          uri: asset.uri,
          fileName: asset.fileName,
          fileSize: asset.fileSize,
          mimeType: asset.mimeType,
        },
      ]);
    }
  }, [maxFiles, mediaItems.length, uploadFiles]);

  const recordVideo = useCallback(async () => {
    if (maxFiles && mediaItems.length >= maxFiles) {
      ErrorAlert.show(`You can only add up to ${maxFiles} files`);
      return;
    }

    // Request camera permission
    const hasCameraPermission = await requestPermission(
      ImagePicker.requestCameraPermissionsAsync,
    );
    if (!hasCameraPermission) return;

    // On Android, also request microphone permission for video recording
    if (Platform.OS === "android") {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
          {
            title: "Microphone Permission",
            message:
              "This app needs access to your microphone to record videos with audio.",
            buttonNeutral: "Ask Me Later",
            buttonNegative: "Cancel",
            buttonPositive: "OK",
          },
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          ErrorAlert.show("Microphone permission is required to record videos");
          return;
        }
      } catch (err) {
        console.error("Error requesting microphone permission:", err);
        ErrorAlert.show("Failed to request microphone permission");
        return;
      }
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["videos"],
      quality: 1,
      videoMaxDuration: 300, // 5 minutes max for videos
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      await uploadFiles([
        {
          uri: asset.uri,
          fileName: asset.fileName,
          fileSize: asset.fileSize,
          mimeType: asset.mimeType,
        },
      ]);
    }
  }, [maxFiles, mediaItems.length, uploadFiles]);

  const addDocument = useCallback(async () => {
    if (maxFiles && mediaItems.length >= maxFiles) {
      ErrorAlert.show(`You can only add up to ${maxFiles} files`);
      return;
    }

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          "application/pdf",
          "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "application/vnd.ms-excel",
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        ],
        copyToCacheDirectory: true,
        multiple: allowMultiple,
      });

      if (!result.canceled && result.assets) {
        const files = result.assets.map((asset) => ({
          uri: asset.uri,
          fileName: asset.name,
          fileSize: asset.size,
          mimeType: asset.mimeType,
        }));

        await uploadFiles(files);
      }
    } catch (error) {
      ErrorAlert.show("Failed to pick document", error);
    }
  }, [maxFiles, mediaItems.length, uploadFiles]);

  const remove = useCallback(
    async (media: Media) => {
      try {
        if (media.id) {
          await deleteMedia(media.url);
        }
        onRemove?.(media);
      } catch (error) {
        console.error("Failed to delete media:", error);
        ErrorAlert.show("Failed to delete attachment");
      }
    },
    [onRemove],
  );

  return {
    mediaItems,
    isUploading,
    addFromGallery,
    addFromCamera,
    recordVideo,
    addDocument,
    remove,
  };
};

export default useMediaManager;
