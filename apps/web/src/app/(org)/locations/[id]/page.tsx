"use client";

import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { LocationDetailsHeader } from "@/components/locations/details/location-details-header";
import { LocationDetailsTabs } from "@/components/locations/details/location-details-tabs";
import { LocationEquipmentTab } from "@/components/locations/details/location-equipment-tab";
import { LocationInfoTab } from "@/components/locations/details/location-info-tab";
import { LocationPinsTab } from "@/components/locations/details/location-pins-tab";
import { QrCodeDialog } from "@/components/locations/details/qr-code-dialog";
import {
  useLocationDetails,
  useUpdateLocationMedia,
} from "@/components/locations/hooks/use-locations";
import {
  HeaderButton,
  headerButtonStyles,
} from "@/components/shared/header-button";
import { MediaViewer } from "@/components/shared/media/media-viewer";
import { EntityNotesTab } from "@/components/shared/notes/entity-notes-tab";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { useHasPermission } from "@/hooks/use-auth-access";
import { useTenant } from "@/lib/stores/auth-store";
import type { Media } from "@pin/contracts/entities";
import {
  AlertTriangle,
  Edit3,
  MapPin,
  MoreVertical,
  Plus,
  QrCode,
} from "lucide-react";
import Link from "next/link";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import { use, useCallback, useState } from "react";

export default function LocationDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const canWriteLocations = useHasPermission("locations.write");
  const canWritePins = useHasPermission("pins.write");
  const { data: location, isLoading, error } = useLocationDetails(id);
  const { mutateAsync: updateMedia } = useUpdateLocationMedia();
  const [activeTab, setActiveTab] = useQueryState(
    "tab",
    parseAsStringLiteral([
      "info",
      "notes",
      "pins",
      "equipment",
    ] as const).withDefault("info"),
  );
  const tenant = useTenant();
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(
    null,
  );
  const [qrDialogOpen, setQrDialogOpen] = useState(false);

  const handleMediaClick = useCallback((index: number) => {
    setSelectedImageIndex(index);
  }, []);

  const handleUploadComplete = useCallback(
    async (newMedia: Media[]) => {
      try {
        await updateMedia({
          locationId: id,
          operation: "add",
          mediaIds: newMedia.map((m) => m.id!).filter(Boolean),
        });
      } catch (error) {
        console.error("Failed to add attachments:", error);
        throw error;
      }
    },
    [id, updateMedia],
  );

  const handleRemoveMedia = useCallback(
    async (mediaItem: Media) => {
      if (!mediaItem.id) return;

      try {
        await updateMedia({
          locationId: id,
          operation: "remove",
          mediaIds: [mediaItem.id],
        });
      } catch (error) {
        console.error("Failed to remove media:", error);
        throw error;
      }
    },
    [id, updateMedia],
  );
  return (
    <>
      <PageShell>
        <PageHeader>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/locations">Locations</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              {location && (
                <>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="max-w-50 truncate">
                      {location.name}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </>
              )}
            </BreadcrumbList>
          </Breadcrumb>
          {location && (
            <div className="ml-auto flex items-center gap-2">
              {canWritePins && (
                <Link
                  href={`/pins/new?from=location&locationId=${location.id}${
                    location.levelIds?.[0]
                      ? `&levelId=${location.levelIds[0]}`
                      : ""
                  }`}
                  className={headerButtonStyles("blue")}
                >
                  <Plus className="h-4 w-4" />
                  Create Pin
                </Link>
              )}

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <HeaderButton iconOnly>
                    <MoreVertical className="h-4 w-4" />
                  </HeaderButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  {canWriteLocations && (
                    <DropdownMenuItem asChild>
                      <Link href={`/locations/${location.id}/edit`}>
                        <Edit3 className="h-4 w-4 mr-2" />
                        Edit Location
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={() => setQrDialogOpen(true)}>
                    <QrCode className="h-4 w-4 mr-2" />
                    Generate QR Code
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </PageHeader>

        <div className="flex flex-1 flex-col min-w-0 min-h-0 overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center py-24">
              <Spinner className="h-8 w-8" />
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
              <AlertTriangle className="h-12 w-12 mb-3 text-muted-foreground/70" />
              <p className="text-lg font-medium">Failed to load location</p>
              <p className="text-sm">
                {error instanceof Error ? error.message : "Unknown error"}
              </p>
            </div>
          ) : !location ? (
            <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
              <MapPin className="h-12 w-12 mb-3 text-muted-foreground/70" />
              <p className="text-lg font-medium">Location not found</p>
            </div>
          ) : (
            <>
              <div className="bg-surface border-b px-4">
                <LocationDetailsHeader location={location} />
                <LocationDetailsTabs
                  activeTab={activeTab}
                  onTabChange={setActiveTab}
                  pinsCount={location.pinsCount}
                  equipmentCount={location.equipmentCount}
                />
              </div>

              {activeTab === "info" ? (
                <div className="overflow-y-auto flex-1 p-4 pt-10 pb-16">
                  <div className="max-w-2xl mx-auto space-y-4">
                    <LocationInfoTab
                      location={location}
                      onTabChange={(tab) =>
                        setActiveTab(
                          tab as "info" | "notes" | "pins" | "equipment",
                        )
                      }
                      onMediaClick={handleMediaClick}
                      onUploadComplete={handleUploadComplete}
                      onRemoveMedia={handleRemoveMedia}
                    />
                  </div>
                </div>
              ) : activeTab === "notes" ? (
                <EntityNotesTab entityType="locations" entityId={id} />
              ) : activeTab === "pins" ? (
                <div className="flex-1 overflow-y-auto p-4">
                  <LocationPinsTab location={location} />
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto p-4">
                  <LocationEquipmentTab location={location} />
                </div>
              )}
            </>
          )}
        </div>
      </PageShell>

      <MediaViewer
        open={selectedImageIndex !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedImageIndex(null);
          }
        }}
        mediaItems={location?.media || []}
        selectedIndex={selectedImageIndex}
        onIndexChange={setSelectedImageIndex}
      />

      {location && tenant && (
        <QrCodeDialog
          open={qrDialogOpen}
          onOpenChange={setQrDialogOpen}
          locationId={location.id}
          locationName={location.name}
          publicSubmissionId={tenant.publicSubmissionId}
          tenantName={tenant.name}
        />
      )}
    </>
  );
}
