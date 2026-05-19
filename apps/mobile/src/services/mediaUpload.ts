import type { ApiResponse, Media } from "@pin/contracts/entities";
import type {
  CreateMediaRecord,
  CreateMediaRecordsRequest,
  DeleteMediaRequest,
  MediaPresignedUrl,
} from "@pin/contracts/media";
import * as FileSystem from "expo-file-system/legacy";
import * as ImageManipulator from "expo-image-manipulator";
import { isImageFile, isVideoFile } from "shared/utils/mediaUtils";
import apiClient from "./api/client";
import {
  deleteSecureLocalFile,
  isSecureAppStorageUri,
  stageInSecureAppStorage,
} from "./secureLocalFile";

interface ProcessedFile {
  uri: string;
  type: string;
  name: string;
  size: number;
}

const compressImage = async (
  mediaUri: string,
  filename: string,
): Promise<ProcessedFile> => {
  const manipulatedImage = await ImageManipulator.manipulateAsync(
    mediaUri,
    [{ resize: { width: 1920 } }],
    { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG },
  );

  const fileInfo = await FileSystem.getInfoAsync(manipulatedImage.uri);
  const size = fileInfo.exists && "size" in fileInfo ? fileInfo.size : 0;

  return {
    uri: manipulatedImage.uri,
    type: "image/jpeg",
    name: filename.replace(/\.[^/.]+$/, ".jpeg") || "image.jpeg",
    size,
  };
};

const isImage = (uri: string, mimeType?: string): boolean =>
  isImageFile(uri) || (mimeType?.startsWith("image/") ?? false);

const processMedia = async (
  mediaUri: string,
  metadata?: { name: string; size: number; mimeType: string },
): Promise<ProcessedFile> => {
  const filename =
    metadata?.name || mediaUri.split("/").pop() || `media-${Date.now()}`;
  const { uri: stagedUri, cleanup } = await stageInSecureAppStorage(
    mediaUri,
    filename,
  );

  try {
    if (metadata) {
      if (isImage(stagedUri, metadata.mimeType)) {
        try {
          const compressed = await compressImage(stagedUri, metadata.name);
          await cleanup();
          return compressed;
        } catch (error) {
          throw new Error("Failed to compress image", error);
        }
      }
      return {
        uri: stagedUri,
        type: metadata.mimeType,
        name: metadata.name,
        size: metadata.size,
      };
    }

    if (isImageFile(stagedUri)) {
      try {
        const compressed = await compressImage(stagedUri, filename);
        await cleanup();
        return compressed;
      } catch (error) {
        throw new Error("Failed to compress image", error);
      }
    }

    if (isVideoFile(stagedUri)) {
      try {
        // Upload original video (skip compression to avoid libandroidlame.so)
        const fileInfo = await FileSystem.getInfoAsync(stagedUri);
        const size = fileInfo.exists && "size" in fileInfo ? fileInfo.size : 0;

        return {
          uri: stagedUri,
          type: "video/mp4",
          name: filename.replace(/\.[^/.]+$/, ".mp4") || "video.mp4",
          size,
        };
      } catch (error) {
        throw new Error("Failed to process video", error);
      }
    }

    throw new Error("Unsupported file type");
  } catch (error) {
    await cleanup();
    throw error;
  }
};

const uploadToStorage = async (
  file: ProcessedFile,
  uploadUrl: string,
  uploadHeaders: Record<string, string>,
  onProgress?: (progress: number) => void,
): Promise<void> => {
  try {
    // Use FileSystem.uploadAsync instead of backgroundUpload
    const uploadResult = await FileSystem.uploadAsync(uploadUrl, file.uri, {
      httpMethod: "PUT",
      headers: uploadHeaders,
      uploadType: FileSystem.FileSystemUploadType.BINARY_CONTENT,
    });

    if (uploadResult.status !== 200) {
      throw new Error(`Upload failed with status ${uploadResult.status}`);
    }

    if (onProgress) onProgress(1);
  } catch (error) {
    console.error("Upload error:", error);
    throw error;
  }
};

export const uploadMedia = async (
  mediaItems: {
    uri: string;
    name?: string;
    size?: number;
    mimeType?: string;
  }[],
  onProgress?: (uri: string, progress: number) => void,
): Promise<CreateMediaRecord[]> => {
  if (!mediaItems || mediaItems.length === 0) return [];

  let files: ProcessedFile[] = [];

  try {
    files = await Promise.all(
      mediaItems.map((item) =>
        processMedia(
          item.uri,
          item.name && item.size && item.mimeType
            ? {
                name: item.name,
                size: item.size,
                mimeType: item.mimeType,
              }
            : undefined,
        ),
      ),
    );

    const response = await apiClient.post<ApiResponse<MediaPresignedUrl[]>>(
      "/api/v1/media/presigned-urls",
      {
        files: files.map((f) => ({ filename: f.name, contentType: f.type })),
      },
    );

    const uploadResults = response.data.data || [];

    await Promise.all(
      files.map((file, i) => {
        const uploadResult = uploadResults[i];
        const mediaItem = mediaItems[i];
        if (!uploadResult) {
          throw new Error("Missing presigned upload result");
        }
        if (!mediaItem) {
          throw new Error("Missing source media item");
        }

        return uploadToStorage(
          file,
          uploadResult.uploadUrl,
          uploadResult.uploadHeaders,
          onProgress
            ? (progress) => onProgress(mediaItem.uri, progress)
            : undefined,
        );
      }),
    );

    return uploadResults.map((result, i) => {
      const file = files[i];
      if (!file) {
        throw new Error("Missing processed media file");
      }

      return {
        key: result.key,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
      };
    });
  } catch (error) {
    console.error("Error in uploadMedia:", error);
    throw error;
  } finally {
    await Promise.all(
      files.map((file) =>
        isSecureAppStorageUri(file.uri)
          ? deleteSecureLocalFile(file.uri)
          : Promise.resolve(),
      ),
    );
  }
};

export const deleteMedia = async (
  fileUrl: string | string[],
): Promise<void> => {
  if (!fileUrl || (Array.isArray(fileUrl) && fileUrl.length === 0)) return;

  const urls = Array.isArray(fileUrl) ? fileUrl : [fileUrl];

  try {
    const payload: DeleteMediaRequest = { urls };
    await apiClient.delete("/api/v1/media", {
      data: payload,
    });
  } catch (error) {
    throw new Error("Failed to delete media", error);
  }
};

export const saveMediaRecords = async (
  uploadedMedia: CreateMediaRecord[],
): Promise<Media[]> => {
  if (!uploadedMedia || uploadedMedia.length === 0) return [];

  try {
    const payload: CreateMediaRecordsRequest = {
      media: uploadedMedia,
    };
    const response = await apiClient.post<ApiResponse<Media[]>>(
      "/api/v1/media/",
      payload,
    );
    return response.data.data || [];
  } catch (error) {
    console.error("Failed to save media records:", error);
    return [];
  }
};
