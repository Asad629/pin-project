"use client";

import { MediaItem } from "@/components/shared/media/media-item";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useAlert } from "@/hooks/use-alert";
import { api } from "@/lib/api";
import type { Media } from "@pin/contracts/entities";
import { allowedMediaTypeValues } from "@pin/contracts/media/values";
import heic2any from "heic2any";
import { File, ImagePlus, Loader2, Upload, X } from "lucide-react";
import Image from "next/image";
import { DragEvent, useEffect, useRef, useState } from "react";

interface UploadingFile {
  id: string;
  name: string;
  type: string;
  url?: string;
  uploading: boolean;
}

interface PresignedUrlResult {
  uploadUrl: string;
  key: string;
}

const MEDIA_ACCEPT = allowedMediaTypeValues.join(",");

export type CustomUploader = (files: globalThis.File[]) => Promise<Media[]>;

export interface AttachmentsSectionProps {
  media?: Media[];
  onMediaClick?: (index: number) => void;
  allMediaItems?: Media[];
  onUploadComplete?: (newMedia: Media[]) => void;
  onRemove?: (removedMedia: Media) => void;
  readonly?: boolean;
  skipConfirmation?: boolean;
  onUploadingChange?: (isUploading: boolean) => void;
  noContainer?: boolean;
  showDragDrop?: boolean;
  label?: string;
  isEditMode?: boolean;
  customUploader?: CustomUploader;
}

export function AttachmentsSection({
  media = [],
  onMediaClick,
  allMediaItems,
  onUploadComplete,
  onRemove,
  readonly = false,
  skipConfirmation = false,
  onUploadingChange,
  noContainer = false,
  showDragDrop = false,
  label,
  isEditMode = false,
  customUploader,
}: AttachmentsSectionProps) {
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showAlert } = useAlert();

  const isUploading = uploadingFiles.some((f) => f.uploading);
  const allMedia = [...uploadingFiles, ...media];

  // Notify parent of uploading state changes
  useEffect(() => {
    if (onUploadingChange) {
      onUploadingChange(isUploading);
    }
  }, [isUploading, onUploadingChange]);

  const convertHeicToJpeg = async (
    file: globalThis.File,
  ): Promise<globalThis.File> => {
    const isHeic =
      file.type === "image/heic" ||
      file.type === "image/heif" ||
      /\.heic$/i.test(file.name) ||
      /\.heif$/i.test(file.name);

    if (!isHeic) return file;

    const blob = await heic2any({
      blob: file,
      toType: "image/jpeg",
      quality: 0.8,
    });
    const jpegBlob = Array.isArray(blob) ? blob[0] : blob;
    const newName = file.name
      .replace(/\.heic$/i, ".jpeg")
      .replace(/\.heif$/i, ".jpeg");
    return new globalThis.File([jpegBlob], newName, { type: "image/jpeg" });
  };

  const handleFileSelect = async (selectedFiles: FileList | null) => {
    if (!selectedFiles || selectedFiles.length === 0) return;

    const rawFiles = Array.from(selectedFiles);
    const filesToUpload = await Promise.all(rawFiles.map(convertHeicToJpeg));
    const tempIds = filesToUpload.map(() => crypto.randomUUID());

    // Add files to UI as uploading
    const newFiles: UploadingFile[] = filesToUpload.map((file, i) => ({
      id: tempIds[i],
      name: file.name,
      type: file.type,
      uploading: true,
    }));

    setUploadingFiles((prev) => [...newFiles, ...prev]);

    try {
      let savedMedia: Media[];

      if (customUploader) {
        savedMedia = await customUploader(filesToUpload);
      } else {
        // Step 1: Get presigned URLs from backend
        const presignedResponse = await api.post<{
          data: PresignedUrlResult[];
        }>("/media/presigned-urls", {
          files: filesToUpload.map((file) => ({
            filename: file.name,
            contentType: file.type,
          })),
        });

        const presignedResults = presignedResponse.data;

        if (!Array.isArray(presignedResults) || presignedResults.length === 0) {
          throw new Error("Invalid response from server");
        }

        // Step 2: Upload files to storage
        const uploadPromises = filesToUpload.map(async (file, i) => {
          const result = presignedResults[i];

          if (!result || !result.uploadUrl) {
            throw new Error(`Invalid presigned URL for ${file.name}`);
          }

          const response = await fetch(result.uploadUrl, {
            method: "PUT",
            headers: {
              "Content-Type": file.type,
            },
            body: file,
          });

          if (!response.ok) {
            throw new Error(
              `Failed to upload ${file.name}: ${response.status}`,
            );
          }

          return result;
        });

        await Promise.all(uploadPromises);

        // Step 3: Save media records to database
        const mediaRecords = presignedResults.map((result, i) => ({
          key: result.key,
          fileName: filesToUpload[i].name,
          fileSize: filesToUpload[i].size,
          mimeType: filesToUpload[i].type,
        }));

        const saveResponse = await api.post<{ data: Media[] }>("/media", {
          media: mediaRecords,
        });

        savedMedia = saveResponse.data;

        if (!Array.isArray(savedMedia) || savedMedia.length === 0) {
          throw new Error("Failed to save media records");
        }
      }

      // Remove uploading files
      setUploadingFiles((prev) => prev.filter((f) => !tempIds.includes(f.id)));

      // Notify parent
      onUploadComplete?.(savedMedia);
    } catch (error) {
      console.error("Media upload error:", error);
      showAlert(
        error instanceof Error ? error.message : "Failed to upload files",
        "destructive",
      );
      // Remove all failed files
      setUploadingFiles((prev) => prev.filter((f) => !tempIds.includes(f.id)));
    }
  };

  const handleRemoveMedia = async (mediaItem: Media) => {
    if (!mediaItem.id) return;

    if (!skipConfirmation) {
      // TODO: Add confirmation dialog if needed
    }

    onRemove?.(mediaItem);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const isImage = (type: string) => type.startsWith("image/");

  // Empty state with drag & drop
  if (allMedia.length === 0 && showDragDrop) {
    return (
      <div className="space-y-3">
        {label && <Label>{label}</Label>}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-lg p-6 transition-colors ${
            isDragging
              ? "border-primary bg-primary/5"
              : "border-muted-foreground/25"
          }`}
        >
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Upload className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium">
                Drag and drop files here, or click to browse
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Supports images, videos, and PDFs
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              Browse Files
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={MEDIA_ACCEPT}
              onChange={(e) => handleFileSelect(e.target.files)}
              className="hidden"
            />
          </div>
        </div>
      </div>
    );
  }

  // Empty state without drag & drop
  if (allMedia.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-6 text-center">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <ImagePlus className="w-8 h-8 text-muted-foreground/70" />
        </div>
        <p className="text-sm font-medium text-foreground mb-1">
          No attachments
        </p>
        <p className="text-xs text-muted-foreground mb-4">
          Add photos, videos, or PDFs
        </p>
        {!readonly && (
          <>
            <Button
              size="sm"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
            >
              <ImagePlus className="h-4 w-4 mr-2" />
              Add Attachments
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={MEDIA_ACCEPT}
              onChange={(e) => handleFileSelect(e.target.files)}
              className="hidden"
            />
          </>
        )}
      </div>
    );
  }

  const content = (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-2">
        {/* Uploading files first */}
        {uploadingFiles.map((file) => (
          <div
            key={file.id}
            className="relative aspect-square rounded-lg border overflow-hidden bg-muted"
          >
            <div className="w-full h-full flex items-center justify-center bg-muted">
              {isImage(file.type) && file.url ? (
                <Image
                  src={file.url}
                  alt={file.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <File className="h-8 w-8 text-muted-foreground/70" />
              )}
            </div>

            {file.uploading && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-white" />
              </div>
            )}

            <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/60 to-transparent p-2 pointer-events-none">
              <p className="text-xs text-white truncate">{file.name}</p>
            </div>
          </div>
        ))}

        {/* Existing media */}
        {media.map((mediaItem) => {
          const isImageOrVideo =
            mediaItem.mimeType?.startsWith("image/") ||
            mediaItem.mimeType?.startsWith("video/");
          const isDocument = !isImageOrVideo;
          const mediaIndex =
            allMediaItems && isImageOrVideo
              ? allMediaItems.findIndex((m) => m.id === mediaItem.id)
              : -1;

          const handleMediaClick = () => {
            if (isEditMode) return;

            if (isDocument) {
              window.open(mediaItem.url, "_blank");
            } else if (onMediaClick && mediaIndex >= 0) {
              onMediaClick(mediaIndex);
            }
          };

          return (
            <div
              key={mediaItem.id}
              className="relative aspect-square rounded-lg overflow-hidden bg-muted group"
            >
              <MediaItem media={mediaItem} onClick={handleMediaClick} />
              {isEditMode && !readonly && (
                <button
                  onClick={() => handleRemoveMedia(mediaItem)}
                  className="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-lg transition-all"
                  aria-label="Remove attachment"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              {!isEditMode && !readonly && showDragDrop && (
                <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveMedia(mediaItem);
                    }}
                    className="h-7 w-7 p-0"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!readonly && (
        <>
          <Button
            size="sm"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
          >
            {isUploading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <ImagePlus className="h-4 w-4 mr-2" />
                Add Attachments
              </>
            )}
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={MEDIA_ACCEPT}
            onChange={(e) => handleFileSelect(e.target.files)}
            className="hidden"
          />
        </>
      )}
    </div>
  );

  if (noContainer) {
    return content;
  }

  return (
    <div className="space-y-3">
      {label && <Label>{label}</Label>}
      {content}
    </div>
  );
}
