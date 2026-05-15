"use client";

import { Spinner } from "@/components/ui/spinner";
import { Download, FileText } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

interface MediaItemProps {
  media: {
    id?: string;
    url: string;
    fileName?: string | null;
    fileSize?: number | null;
    mimeType?: string | null;
  };
}

interface MediaItemPropsWithClick extends MediaItemProps {
  onClick?: () => void;
}

const formatFileSize = (bytes?: number | null): string => {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const getFileExtension = (filename?: string | null): string => {
  if (!filename) return "FILE";
  const parts = filename.split(".");
  return parts.length > 1 ? parts[parts.length - 1].toUpperCase() : "FILE";
};

export function MediaItem({ media, onClick }: MediaItemPropsWithClick) {
  const [imageLoading, setImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);

  const isImage = media.mimeType?.startsWith("image/");
  const isVideo = media.mimeType?.startsWith("video/");
  const isDocument = !isImage && !isVideo;

  if (isDocument) {
    const fileExtension = getFileExtension(media.fileName);
    const fileSize = formatFileSize(media.fileSize);

    return (
      <div
        className="aspect-square rounded-md border border-border overflow-hidden bg-gradient-to-br from-blue-500/10 to-gray-500/10 flex flex-col items-center justify-center p-3 cursor-pointer hover:shadow-md transition-all group"
        onClick={onClick}
      >
        <div className="w-12 h-12 rounded-lg bg-blue-500/15 flex items-center justify-center mb-2 group-hover:bg-blue-500/20 transition-colors">
          <FileText className="w-6 h-6 text-blue-600" />
        </div>
        <div className="text-[10px] font-semibold text-blue-600 mb-1">
          {fileExtension}
        </div>
        {media.fileName && (
          <div className="text-[9px] text-muted-foreground text-center line-clamp-2 w-full px-1">
            {media.fileName}
          </div>
        )}
        {fileSize && (
          <div className="text-2 text-muted-foreground/70 mt-1">{fileSize}</div>
        )}
        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center">
            <Download className="w-3 h-3 text-white" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="aspect-square rounded-md border border-border overflow-hidden bg-muted flex items-center justify-center relative cursor-pointer hover:opacity-90 transition-opacity"
      onClick={onClick}
    >
      {isVideo ? (
        <>
          <video
            src={media.url}
            className="w-full h-full object-cover"
            muted
            onLoadedData={() => setImageLoading(false)}
            onError={() => {
              setImageLoading(false);
              setImageError(true);
            }}
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/20">
            <div className="w-12 h-12 rounded-full bg-white/80 flex items-center justify-center">
              <div className="w-0 h-0 border-l-4 border-l-gray-900 border-t-[10px] border-t-transparent border-b-[10px] border-b-transparent ml-1" />
            </div>
          </div>
        </>
      ) : (
        <>
          {imageLoading && (
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <Spinner className="h-6 w-6" />
            </div>
          )}
          {imageError ? (
            <div className="flex flex-col items-center justify-center w-full h-full">
              <FileText className="w-8 h-8 text-muted-foreground/70" />
              <span className="text-xs text-muted-foreground mt-1">
                Failed to load
              </span>
            </div>
          ) : (
            <Image
              src={media.url}
              alt={media.fileName || "Attachment"}
              fill
              className="object-cover"
              onLoad={() => setImageLoading(false)}
              onError={() => {
                setImageLoading(false);
                setImageError(true);
              }}
              unoptimized
            />
          )}
        </>
      )}
    </div>
  );
}
