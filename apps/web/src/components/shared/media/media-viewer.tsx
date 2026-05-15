"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Media } from "@pin/contracts/entities";
import {
  Archive,
  Building,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  MapPin,
  Wrench,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface MediaViewerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mediaItems: Media[];
  selectedIndex: number | null;
  onIndexChange: (index: number | null) => void;
  entityInfo?: Array<{
    entityType:
      | "pin"
      | "equipment"
      | "location"
      | "inventory"
      | "note"
      | "completion"
      | null;
    entityId: string | null;
    entityName?: string | null;
  }>;
}

const getEntityIcon = (entityType: string | null) => {
  switch (entityType) {
    case "pin":
      return <MapPin className="w-4 h-4" />;
    case "equipment":
      return <Wrench className="w-4 h-4" />;
    case "location":
      return <Building className="w-4 h-4" />;
    case "inventory":
      return <Archive className="w-4 h-4" />;
    default:
      return null;
  }
};

const getEntityPath = (
  entityType: string | null,
  entityId: string | null,
): string | null => {
  if (!entityType || !entityId) return null;

  switch (entityType) {
    case "pin":
    case "note":
    case "completion":
      return `/pins/${entityId}`;
    case "equipment":
      return `/equipment/${entityId}`;
    case "location":
      return `/locations/${entityId}`;
    case "inventory":
      return `/inventory/${entityId}`;
    default:
      return null;
  }
};

export function MediaViewer({
  open,
  onOpenChange,
  mediaItems,
  selectedIndex,
  onIndexChange,
  entityInfo,
}: MediaViewerProps) {
  const router = useRouter();
  const [imageDimensions, setImageDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [viewerError, setViewerError] = useState(false);

  const selectedMedia =
    selectedIndex !== null ? mediaItems[selectedIndex] : null;
  const selectedEntity =
    selectedIndex !== null && entityInfo ? entityInfo[selectedIndex] : null;

  const handlePrevious = () => {
    if (selectedIndex !== null && selectedIndex > 0) {
      onIndexChange(selectedIndex - 1);
      setViewerError(false);
    }
  };

  const handleNext = () => {
    if (selectedIndex !== null && selectedIndex < mediaItems.length - 1) {
      onIndexChange(selectedIndex + 1);
      setViewerError(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="p-0 flex flex-col bg-black/95 border-none **:data-[slot=dialog-close]:text-white **:data-[slot=dialog-close]:bg-white/10 **:data-[slot=dialog-close]:hover:bg-white/20 **:data-[slot=dialog-close]:rounded-full **:data-[slot=dialog-close]:p-2 **:data-[slot=dialog-close]:opacity-100"
        style={{
          maxWidth: imageDimensions
            ? `min(95vw, ${imageDimensions.width}px)`
            : "95vw",
          maxHeight: imageDimensions
            ? `min(95vh, ${imageDimensions.height + 60}px)`
            : "95vh",
          width: imageDimensions ? `${imageDimensions.width}px` : "auto",
          height: "auto",
        }}
      >
        {selectedMedia && (
          <>
            <DialogHeader className="px-6 pt-4 pb-2 pr-16 shrink-0">
              <div className="flex flex-col gap-2">
                <DialogTitle className="text-lg text-white">
                  {selectedMedia.fileName || "Media"}
                </DialogTitle>
                {selectedEntity &&
                  selectedEntity.entityName &&
                  selectedEntity.entityId && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        const path = getEntityPath(
                          selectedEntity.entityType,
                          selectedEntity.entityId,
                        );
                        if (path) {
                          router.push(path);
                          onOpenChange(false);
                        }
                      }}
                      className="text-white hover:bg-white/10 gap-2 w-fit"
                    >
                      {getEntityIcon(selectedEntity.entityType)}
                      <span className="text-sm">
                        {selectedEntity.entityName}
                      </span>
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  )}
              </div>
            </DialogHeader>
            <div className="relative flex items-center justify-center bg-black overflow-hidden">
              {mediaItems.length > 1 && (
                <>
                  <button
                    onClick={handlePrevious}
                    disabled={selectedIndex === 0}
                    className="absolute left-4 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    aria-label="Previous"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </button>
                  <button
                    onClick={handleNext}
                    disabled={selectedIndex === mediaItems.length - 1}
                    className="absolute right-4 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    aria-label="Next"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>
                </>
              )}
              <div className="relative flex items-center justify-center min-h-100 min-w-100">
                {viewerError ? (
                  <div className="flex flex-col items-center justify-center p-8">
                    <FileText className="w-16 h-16 text-gray-400 mb-4" />
                    <span className="text-lg text-gray-300 font-medium">
                      Failed to load
                    </span>
                    <span className="text-sm text-gray-400 mt-2">
                      {selectedMedia.fileName || "Media"}
                    </span>
                  </div>
                ) : selectedMedia.mimeType?.startsWith("video/") ? (
                  <video
                    src={selectedMedia.url}
                    controls
                    className="w-auto h-auto max-w-[90vw] max-h-[85vh] object-contain"
                    onLoadedMetadata={(e) => {
                      const video = e.currentTarget;
                      setImageDimensions({
                        width: Math.min(
                          video.videoWidth,
                          window.innerWidth * 0.9,
                        ),
                        height: Math.min(
                          video.videoHeight,
                          window.innerHeight * 0.85,
                        ),
                      });
                    }}
                    onError={() => {
                      setViewerError(true);
                    }}
                  />
                ) : (
                  <Image
                    src={selectedMedia.url}
                    alt={selectedMedia.fileName || "Image"}
                    width={0}
                    height={0}
                    sizes="95vw"
                    className="w-auto h-auto max-w-[90vw] max-h-[85vh] object-contain block"
                    onLoad={(e) => {
                      const img = e.currentTarget;
                      setImageDimensions({
                        width: Math.min(
                          img.naturalWidth,
                          window.innerWidth * 0.9,
                        ),
                        height: Math.min(
                          img.naturalHeight,
                          window.innerHeight * 0.85,
                        ),
                      });
                      setViewerError(false);
                    }}
                    onError={() => {
                      setViewerError(true);
                    }}
                    unoptimized
                  />
                )}
              </div>
              {mediaItems.length > 1 && (
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 px-3 py-1 rounded-full bg-black/50 text-white text-sm">
                  {selectedIndex! + 1} / {mediaItems.length}
                </div>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
