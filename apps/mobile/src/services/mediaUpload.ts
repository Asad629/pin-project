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
  if (metadata) {
    if (isImage(mediaUri, metadata.mimeType)) {
      try {
        return await compressImage(mediaUri, metadata.name);
      } catch (error) {
        throw new Error("Failed to compress image", error);
      }
    }
    return {
      uri: mediaUri,
      type: metadata.mimeType,
      name: metadata.name,
      size: metadata.size,
    };
  }

  const filename = mediaUri.split("/").pop() || "media";

  if (isImageFile(mediaUri)) {
    try {
      return await compressImage(mediaUri, filename);
    } catch (error) {
      throw new Error("Failed to compress image", error);
    }
  }

  if (isVideoFile(mediaUri)) {
    try {
      // Upload original video (skip compression to avoid libandroidlame.so)
      const fileInfo = await FileSystem.getInfoAsync(mediaUri);
      const size = fileInfo.exists && "size" in fileInfo ? fileInfo.size : 0;

      return {
        uri: mediaUri,
        type: "video/mp4",
        name: filename.replace(/\.[^/.]+$/, ".mp4") || "video.mp4",
        size,
      };
    } catch (error) {
      throw new Error("Failed to process video", error);
    }
  }

  throw new Error("Unsupported file type");
};

const uploadToStorage = async (
  file: ProcessedFile,
  uploadUrl: string,
  onProgress?: (progress: number) => void,
): Promise<void> => {
  try {
    // Use FileSystem.uploadAsync instead of backgroundUpload
    const uploadResult = await FileSystem.uploadAsync(uploadUrl, file.uri, {
      httpMethod: "PUT",
      headers: { "Content-Type": file.type },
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

  try {
    const files = await Promise.all(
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
