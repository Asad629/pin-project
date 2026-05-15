"use client";

import { DetailSection } from "@/components/pins/details/sections/detail-section";
import {
  AssigneeSelectorDialog,
  type AssigneeValue,
} from "@/components/shared/assignee-selector-dialog";
import { AttachmentsSection } from "@/components/shared/attachments";
import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { PinCard } from "@/components/shared/cards/pin-card";
import { EquipmentSelectorDialog } from "@/components/shared/dialogs/equipment-selector-dialog";
import { FollowersDialog } from "@/components/shared/dialogs/followers-dialog";
import { LocationPickerDialog } from "@/components/shared/dialogs/location-picker-dialog";
import { InfoField } from "@/components/shared/info-field";
import { MapPreview } from "@/components/shared/map/map-preview";
import { Button } from "@/components/ui/button";
import { useHasPermission } from "@/hooks/use-auth-access";
import { INCIDENT_CONFIG } from "@/lib/config/incident-config";
import { getLevelName } from "@/lib/levels";
import { formatDate, getFullName } from "@/lib/utils";
import type { Equipment, Incident, Media, User } from "@pin/contracts/entities";
import type { IncidentStatus } from "@pin/contracts/incidents";
import { Check, ChevronRight, Copy, MapPin, Wrench } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { FaShieldAlt } from "react-icons/fa";
import { IncidentStatusTimeline } from "./incident-status-timeline";

interface IncidentInfoTabProps {
  incident: Incident;
  allMediaItems: Media[];
  onMediaClick: (index: number) => void;
  changeStatus: (params: {
    incidentId: string;
    status: string;
  }) => Promise<unknown>;
  isChangingStatus: boolean;
  updateIncident: (params: {
    incidentId: string;
    updateObject: Record<string, unknown>;
  }) => Promise<unknown>;
  isUpdatingIncident: boolean;
  updateMedia: (params: {
    operation: "add" | "remove";
    mediaIds: string[];
  }) => Promise<unknown>;
  updateFollowers: (params: {
    incidentId: string;
    followerIds: string[];
  }) => Promise<unknown>;
  isUpdatingFollowers: boolean;
}

export function IncidentInfoTab({
  incident,
  allMediaItems,
  onMediaClick,
  changeStatus,
  isChangingStatus,
  updateIncident,
  isUpdatingIncident,
  updateMedia,
  updateFollowers,
  isUpdatingFollowers,
}: IncidentInfoTabProps) {
  const canWriteIncidents = useHasPermission("incidents.write");
  const [followersDialogOpen, setFollowersDialogOpen] = useState(false);
  const [assigneeDialogOpen, setAssigneeDialogOpen] = useState(false);
  const [locationDialogOpen, setLocationDialogOpen] = useState(false);
  const [equipmentDialogOpen, setEquipmentDialogOpen] = useState(false);
  const [attachmentsEditMode, setAttachmentsEditMode] = useState(false);
  const [copiedCaseId, setCopiedCaseId] = useState(false);

  const typeConfig =
    INCIDENT_CONFIG[incident.incidentType as keyof typeof INCIDENT_CONFIG];

  const handleStatusChange = async (status: IncidentStatus) => {
    await changeStatus({ incidentId: incident.id, status });
  };

  const handleLocationUpdate = async (location: {
    coordinates: string;
    levelId: string;
    mappedinLocationId: string | null;
  }) => {
    await updateIncident({
      incidentId: incident.id,
      updateObject: {
        coordinates: location.coordinates,
        levelId: location.levelId,
        mappedinLocationId: location.mappedinLocationId,
      },
    });
    setLocationDialogOpen(false);
  };

  const handleEquipmentSelect = async (equipment: Equipment | null) => {
    await updateIncident({
      incidentId: incident.id,
      updateObject: {
        equipmentId: equipment?.id || null,
      },
    });
    setEquipmentDialogOpen(false);
  };

  const handleUpdateFollowers = async (followers: User[]) => {
    await updateFollowers({
      incidentId: incident.id,
      followerIds: followers.map((f) => f.id),
    });
    setFollowersDialogOpen(false);
  };

  const handleUploadComplete = async (newMedia: Media[]) => {
    await updateMedia({
      operation: "add",
      mediaIds: newMedia.map((m) => m.id!).filter(Boolean),
    });
  };

  const handleRemoveMedia = async (mediaItem: Media) => {
    if (!mediaItem.id) return;
    await updateMedia({
      operation: "remove",
      mediaIds: [mediaItem.id],
    });
  };

  const handleCopyCaseId = () => {
    navigator.clipboard.writeText(incident.caseId);
    setCopiedCaseId(true);
    setTimeout(() => setCopiedCaseId(false), 2000);
  };

  return (
    <>
      <div className="rounded-lg bg-surface border border-border p-4 space-y-3">
        <InfoField
          icon={<FaShieldAlt className="w-4 h-4" />}
          color="red"
          className="gap-2"
        >
          <span className="text-xs text-muted-foreground">
            #{incident.caseId}
          </span>
        </InfoField>
        <div>
          <p className="font-medium text-foreground">{incident.title}</p>
          {incident.description && (
            <p className="text-sm text-muted-foreground mt-1 whitespace-pre-wrap">
              {incident.description}
            </p>
          )}
        </div>
      </div>

      <IncidentStatusTimeline
        currentStatus={incident.status}
        timestamps={{
          createdAt: incident.createdAt,
          dispatched: incident.dispatched,
          onScene: incident.onScene,
          cleared: incident.cleared,
        }}
        onChangeStatus={handleStatusChange}
        isChangingStatus={isChangingStatus}
      />

      <DetailSection
        title="Assigned to"
        headerClassName="text-muted-foreground font-normal"
        action={
          canWriteIncidents ? (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setAssigneeDialogOpen(true)}
            >
              {incident.assignee ? "Reassign" : "Assign"}
            </Button>
          ) : undefined
        }
      >
        {incident.assignee ? (
          <Link
            href={`/users/${incident.assignee.id}`}
            className="flex items-center justify-between hover:bg-muted/50 -mx-4 -mb-2 px-4 py-2 rounded-b-lg transition-colors"
          >
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <div className="shrink-0">
                <UserAvatar user={incident.assignee} size={40} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-base font-medium text-foreground leading-tight">
                  {getFullName(incident.assignee)}
                </div>
                {incident.assignee.departments?.[0] && (
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {incident.assignee.departments[0].name}
                  </div>
                )}
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground/70 shrink-0" />
          </Link>
        ) : (
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
              <span className="text-muted-foreground/70 text-xs">?</span>
            </div>
            <span className="text-sm text-muted-foreground">Unassigned</span>
          </div>
        )}
      </DetailSection>

      <AssigneeSelectorDialog
        open={assigneeDialogOpen}
        onOpenChange={setAssigneeDialogOpen}
        value={
          incident.assignee
            ? {
                user: incident.assignee,
                assignedToDepartment: incident.assignee
                  .departments?.[0] as AssigneeValue["assignedToDepartment"],
              }
            : null
        }
        onSelect={async (val: AssigneeValue) => {
          const userId = val.user?.id ?? null;
          await updateIncident({
            incidentId: incident.id,
            updateObject: { assigneeId: userId },
          });
        }}
        title="Select Assignee"
        usersOnly
      />

      <DetailSection
        title="Details"
        headerClassName="text-muted-foreground font-normal"
      >
        <div>
          <div className="py-2">
            <p className="text-xs text-muted-foreground mb-1">Case ID</p>
            <div className="flex items-center justify-between">
              <span className="text-sm text-foreground">{incident.caseId}</span>
              <button
                onClick={handleCopyCaseId}
                className="p-1 rounded hover:bg-muted transition-colors"
                aria-label="Copy case ID"
              >
                {copiedCaseId ? (
                  <Check className="w-4 h-4 text-green-500" />
                ) : (
                  <Copy className="w-4 h-4 text-muted-foreground/70" />
                )}
              </button>
            </div>
          </div>

          <div className="border-t border-border" />

          {typeConfig && (
            <>
              <div className="py-2">
                <p className="text-xs text-muted-foreground mb-1">Type</p>
                <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium bg-red-500/10 text-red-600 border border-red-600">
                  <FaShieldAlt className="w-3 h-3" />
                  {typeConfig.label}
                </span>
              </div>
              <div className="border-t border-border" />
            </>
          )}

          {incident.incidentSubcategory && (
            <>
              <div className="py-2">
                <p className="text-xs text-muted-foreground mb-1">
                  Subcategory
                </p>
                <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-muted text-foreground">
                  {incident.incidentSubcategory}
                </span>
              </div>
              <div className="border-t border-border" />
            </>
          )}

          {incident.reportedBy && (
            <div className="py-2">
              <p className="text-xs text-muted-foreground mb-1">Reporter</p>
              <div className="flex items-center gap-2">
                <UserAvatar user={incident.reportedBy} size={24} />
                <span className="text-sm text-foreground">
                  {getFullName(incident.reportedBy)}
                </span>
              </div>
            </div>
          )}

          <div className="border-t border-border" />

          <div className="py-2">
            <p className="text-xs text-muted-foreground mb-1">Created</p>
            <span className="text-sm text-foreground">
              {formatDate(incident.createdAt)}
            </span>
          </div>
        </div>
      </DetailSection>

      {incident.convertedFromPin && (
        <DetailSection
          title="Converted from Pin"
          headerClassName="text-muted-foreground font-normal"
        >
          <PinCard pin={incident.convertedFromPin} showLocation showEquipment />
        </DetailSection>
      )}

      {(incident.location || incident.levelId || incident.coordinates) && (
        <DetailSection
          title="Location"
          headerClassName="text-muted-foreground font-normal"
          action={
            canWriteIncidents ? (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setLocationDialogOpen(true)}
              >
                Edit
              </Button>
            ) : undefined
          }
        >
          {incident.location ? (
            <Link
              href={`/locations/${incident.location.id}`}
              className="flex items-center justify-between hover:bg-muted/50 -mx-4 px-4 py-2 rounded-lg transition-colors"
            >
              <InfoField
                icon={<MapPin className="w-5 h-5" />}
                color="blue"
                iconSize="md"
              >
                <span className="text-sm font-medium text-blue-600 block">
                  {incident.location.name}
                </span>
                {incident.levelId && (
                  <span className="text-xs text-muted-foreground">
                    {getLevelName(incident.levelId)}
                  </span>
                )}
              </InfoField>
              <ChevronRight className="w-5 h-5 text-muted-foreground/70" />
            </Link>
          ) : (
            <InfoField
              icon={<MapPin className="w-5 h-5" />}
              color="blue"
              iconSize="md"
            >
              <span className="text-sm font-medium text-foreground block">
                Unspecified
              </span>
              {incident.levelId && (
                <span className="text-xs text-muted-foreground">
                  {getLevelName(incident.levelId)}
                </span>
              )}
            </InfoField>
          )}
          {incident.coordinates && incident.levelId && (
            <div className="mt-3">
              <MapPreview
                coordinates={incident.coordinates}
                levelId={incident.levelId}
                marker={{ type: "incident" }}
              />
            </div>
          )}
        </DetailSection>
      )}

      {incident.equipment && (
        <DetailSection
          title="Equipment"
          headerClassName="text-muted-foreground font-normal"
          action={
            canWriteIncidents ? (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setEquipmentDialogOpen(true)}
              >
                Edit
              </Button>
            ) : undefined
          }
        >
          <InfoField
            icon={<Wrench className="w-5 h-5" />}
            color="orange"
            iconSize="md"
          >
            <span className="text-sm text-foreground">
              {incident.equipment.name}
            </span>
          </InfoField>
        </DetailSection>
      )}

      <DetailSection
        title="Attachments"
        count={incident.media.length}
        action={
          canWriteIncidents &&
          incident.media.length > 0 && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setAttachmentsEditMode(!attachmentsEditMode)}
            >
              {attachmentsEditMode ? "Done" : "Edit"}
            </Button>
          )
        }
      >
        <AttachmentsSection
          media={incident.media}
          onMediaClick={onMediaClick}
          allMediaItems={allMediaItems}
          onUploadComplete={handleUploadComplete}
          onRemove={handleRemoveMedia}
          isEditMode={attachmentsEditMode}
          readonly={!canWriteIncidents}
        />
      </DetailSection>

      <DetailSection
        title="Followers"
        count={incident.followers?.length || 0}
        headerClassName="text-muted-foreground font-normal"
        action={
          canWriteIncidents ? (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setFollowersDialogOpen(true)}
            >
              Edit
            </Button>
          ) : undefined
        }
      >
        {incident.followers && incident.followers.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {incident.followers.map((follower) => (
              <div key={follower.id} className="flex items-center gap-2">
                <UserAvatar user={follower} size={28} />
                <span className="text-xs text-muted-foreground">
                  {getFullName(follower)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground/70 italic">
            No followers
          </p>
        )}
      </DetailSection>

      <FollowersDialog
        open={followersDialogOpen}
        onOpenChange={setFollowersDialogOpen}
        value={incident.followers || []}
        onSave={handleUpdateFollowers}
        isLoading={isUpdatingFollowers}
      />

      <LocationPickerDialog
        open={locationDialogOpen}
        onOpenChange={setLocationDialogOpen}
        onSubmit={handleLocationUpdate}
        marker={{ type: "incident" }}
        isSubmitting={isUpdatingIncident}
        submitButtonText="Update Location"
      />

      <EquipmentSelectorDialog
        open={equipmentDialogOpen}
        onOpenChange={setEquipmentDialogOpen}
        onSelect={handleEquipmentSelect}
        currentEquipment={incident.equipment || null}
        locationId={incident.levelId || undefined}
      />
    </>
  );
}
