"use client";

import { AttachmentsSection } from "@/components/shared/attachments";
import { SectionCard } from "@/components/shared/cards/section-card";
import { MapPreview } from "@/components/shared/map/map-preview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getLevelName } from "@/lib/levels";
import { formatDateAtTime } from "@/lib/utils";
import type { LocationData, Media } from "@pin/contracts/entities";
import { MapPin, Pencil, Pin, Wrench } from "lucide-react";
import { AutoFollowUsersSection } from "./auto-follow-users-section";
import { EmergencyContactsSection } from "./emergency-contacts-section";

interface LocationInfoTabProps {
  location: LocationData;
  onEdit?: () => void;
  onMediaClick?: (index: number) => void;
  onTabChange?: (tab: string) => void;
  onUploadComplete?: (newMedia: Media[]) => void;
  onRemoveMedia?: (media: Media) => void;
}

export function LocationInfoTab({
  location,
  onEdit,
  onMediaClick,
  onTabChange,
  onUploadComplete,
  onRemoveMedia,
}: LocationInfoTabProps) {
  return (
    <>
      {onEdit && (
        <div className="flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={onEdit}>
            <Pencil className="h-4 w-4 mr-2" />
            Edit
          </Button>
        </div>
      )}

      <SectionCard>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-lg bg-blue-500/10 flex items-center justify-center">
            <MapPin className="w-8 h-8 text-blue-600" />
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-semibold tracking-tight text-heading">
              {location.name}
            </h1>
          </div>
        </div>
      </SectionCard>

      {(location.pinsCount !== undefined ||
        location.equipmentCount !== undefined) && (
        <div className="flex gap-4">
          {location.pinsCount !== undefined && (
            <SectionCard className="flex-1">
              <button
                onClick={() => onTabChange?.("pins")}
                className="flex items-center gap-3 text-left w-full"
              >
                <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                  <Pin className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <span className="text-2xl font-semibold text-foreground">
                    {location.pinsCount}
                  </span>
                  <span className="text-xs text-muted-foreground block">
                    Pins
                  </span>
                </div>
              </button>
            </SectionCard>
          )}
          {location.equipmentCount !== undefined && (
            <SectionCard className="flex-1">
              <button
                onClick={() => onTabChange?.("equipment")}
                className="flex items-center gap-3 text-left w-full"
              >
                <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
                  <Wrench className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <span className="text-2xl font-semibold text-foreground">
                    {location.equipmentCount}
                  </span>
                  <span className="text-xs text-muted-foreground block">
                    Equipment
                  </span>
                </div>
              </button>
            </SectionCard>
          )}
        </div>
      )}

      {location.mappedinLocationId && location.levelIds?.[0] && (
        <SectionCard>
          <MapPreview
            mappedinLocationId={location.mappedinLocationId}
            levelId={location.levelIds[0]}
          />
        </SectionCard>
      )}

      <EmergencyContactsSection
        locationId={location.id}
        contacts={location.emergencyContacts || []}
      />

      <AutoFollowUsersSection
        locationId={location.id}
        locationName={location.name}
      />

      <SectionCard>
        <span className="text-sm font-medium text-foreground block mb-3">
          Attachments
        </span>
        <AttachmentsSection
          media={location.media || []}
          onMediaClick={onMediaClick}
          allMediaItems={location.media || []}
          onUploadComplete={onUploadComplete}
          onRemove={onRemoveMedia}
          readonly={false}
        />
      </SectionCard>

      <SectionCard>
        <span className="text-sm font-medium text-foreground block mb-3">
          Details
        </span>
        <div className="divide-y divide-border">
          <div className="py-3 first:pt-0">
            <span className="text-xs text-muted-foreground block mb-1">
              Location ID
            </span>
            <span className="text-sm text-foreground font-mono">
              {location.id}
            </span>
          </div>
          {location.building && (
            <div className="py-3">
              <span className="text-xs text-muted-foreground block mb-1">
                Building
              </span>
              <span className="text-sm text-foreground">
                {location.building}
              </span>
            </div>
          )}
          {location.levelIds && location.levelIds.length > 0 && (
            <div className="py-3">
              <span className="text-xs text-muted-foreground block mb-1">
                Levels ({location.levelIds.length})
              </span>
              <div className="flex flex-wrap gap-2">
                {location.levelIds.map((levelId) => (
                  <Badge key={levelId} variant="secondary">
                    {getLevelName(levelId)}
                  </Badge>
                ))}
              </div>
            </div>
          )}
          {location.tags && location.tags.length > 0 && (
            <div className="py-3">
              <span className="text-xs text-muted-foreground block mb-1">
                Tags ({location.tags.length})
              </span>
              <div className="flex flex-wrap gap-2">
                {location.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}
          {location.mappedinLocationId && (
            <div className="py-3">
              <span className="text-xs text-muted-foreground block mb-1">
                Mappedin ID
              </span>
              <span className="text-sm text-foreground font-mono">
                {location.mappedinLocationId}
              </span>
            </div>
          )}
          <div className="py-3">
            <span className="text-xs text-muted-foreground block mb-1">
              Created
            </span>
            <span className="text-sm text-foreground">
              {formatDateAtTime(location.createdAt)}
            </span>
          </div>
          <div className="py-3 last:pb-0">
            <span className="text-xs text-muted-foreground block mb-1">
              Last Updated
            </span>
            <span className="text-sm text-foreground">
              {formatDateAtTime(location.updatedAt)}
            </span>
          </div>
        </div>
      </SectionCard>
    </>
  );
}
