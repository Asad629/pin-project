"use client";

import { Spinner } from "@/components/ui/spinner";
import { getFullName } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import {
  Archive,
  Building,
  Image as ImageIcon,
  MapPin,
  Wrench,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MediaItem } from "./media-item";
import { MediaViewer } from "./media-viewer";

interface MediaWithEntity {
  id: string;
  url: string;
  fileName?: string | null;
  fileSize?: number | null;
  mimeType?: string | null;
  uploadedAt: Date | string;
  uploadedBy?: {
    id: string;
    firstName: string;
    lastName: string;
    profilePicture?: string | null;
  };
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
}

interface MediaGridProps {
  media: MediaWithEntity[];
  isLoading?: boolean;
  loadMoreRef?: React.RefObject<HTMLDivElement | null>;
  isFetchingNextPage?: boolean;
}

const getEntityIcon = (entityType: string | null) => {
  switch (entityType) {
    case "pin":
      return <MapPin className="w-3 h-3" />;
    case "equipment":
      return <Wrench className="w-3 h-3" />;
    case "location":
      return <Building className="w-3 h-3" />;
    case "inventory":
      return <Archive className="w-3 h-3" />;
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

export function MediaGrid({
  media,
  isLoading,
  loadMoreRef,
  isFetchingNextPage,
}: MediaGridProps) {
  const router = useRouter();
  const [viewerOpen, setViewerOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const imageVideoMedia = media.filter(
    (item) =>
      item.mimeType?.startsWith("image/") ||
      item.mimeType?.startsWith("video/"),
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner className="w-8 h-8" />
      </div>
    );
  }

  if (media.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <ImageIcon className="w-8 h-8 text-muted-foreground/70" />
        </div>
        <p className="text-sm font-medium text-foreground mb-1">
          No media found
        </p>
        <p className="text-xs text-muted-foreground">
          Media uploaded will appear here
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {media.map((item) => {
          const entityPath = getEntityPath(item.entityType, item.entityId);
          const uploadedDate =
            typeof item.uploadedAt === "string"
              ? new Date(item.uploadedAt)
              : item.uploadedAt;

          const isImageOrVideo =
            item.mimeType?.startsWith("image/") ||
            item.mimeType?.startsWith("video/");

          return (
            <div
              key={item.id}
              className="group relative rounded-lg border border-border overflow-hidden hover:shadow-lg transition-shadow"
            >
              <div className="aspect-square">
                <MediaItem
                  media={item}
                  onClick={() => {
                    if (isImageOrVideo) {
                      const viewerIndex = imageVideoMedia.findIndex(
                        (m) => m.id === item.id,
                      );
                      setSelectedIndex(viewerIndex);
                      setViewerOpen(true);
                    } else {
                      window.open(item.url, "_blank");
                    }
                  }}
                />
              </div>

              <div className="p-2 bg-surface border-t border-border">
                {entityPath && item.entityName && (
                  <button
                    onClick={() => router.push(entityPath)}
                    className="flex items-center gap-1.5 w-full text-left mb-1 hover:bg-muted/50 rounded px-1 py-0.5 transition-colors"
                  >
                    <div className="text-blue-600 shrink-0">
                      {getEntityIcon(item.entityType)}
                    </div>
                    <span className="text-xs font-medium text-blue-600 truncate">
                      {item.entityName}
                    </span>
                  </button>
                )}

                {item.uploadedBy && (
                  <p className="text-[10px] text-muted-foreground truncate">
                    by {getFullName(item.uploadedBy)}
                  </p>
                )}

                <p className="text-[10px] text-muted-foreground/70">
                  {formatDistanceToNow(uploadedDate, { addSuffix: true })}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {loadMoreRef && (
        <div ref={loadMoreRef} className="py-4">
          {isFetchingNextPage && (
            <div className="flex justify-center">
              <Spinner className="h-4 w-4" />
            </div>
          )}
        </div>
      )}

      <MediaViewer
        open={viewerOpen}
        onOpenChange={setViewerOpen}
        mediaItems={imageVideoMedia.map((m) => ({
          id: m.id,
          url: m.url,
          fileName: m.fileName || undefined,
          fileSize: m.fileSize || undefined,
          mimeType: m.mimeType || undefined,
          uploadedAt:
            typeof m.uploadedAt === "string"
              ? m.uploadedAt
              : m.uploadedAt.toISOString(),
          uploadedById: m.uploadedBy?.id || "",
          tenantId: "",
          createdAt:
            typeof m.uploadedAt === "string"
              ? new Date(m.uploadedAt)
              : m.uploadedAt,
          updatedAt:
            typeof m.uploadedAt === "string"
              ? new Date(m.uploadedAt)
              : m.uploadedAt,
        }))}
        selectedIndex={selectedIndex}
        onIndexChange={setSelectedIndex}
        entityInfo={imageVideoMedia.map((m) => ({
          entityType: m.entityType,
          entityId: m.entityId,
          entityName: m.entityName,
        }))}
      />
    </>
  );
}
