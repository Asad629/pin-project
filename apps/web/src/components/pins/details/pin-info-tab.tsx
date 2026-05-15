"use client";

import { useEquipmentDetails } from "@/components/equipment/hooks/use-equipment-details";
import { useMovePinProject } from "@/components/projects/hooks";
import { ProjectSelectorDialog } from "@/components/projects/project-selector-dialog";
import {
  AssigneeSelectorDialog,
  type AssigneeValue,
} from "@/components/shared/assignee-selector-dialog";
import { AttachmentsSection } from "@/components/shared/attachments";
import { DueDateDialog } from "@/components/shared/dialogs/due-date-dialog";
import { EquipmentSelectorDialog } from "@/components/shared/dialogs/equipment-selector-dialog";
import { FollowersDialog } from "@/components/shared/dialogs/followers-dialog";
import { LocationPickerDialog } from "@/components/shared/dialogs/location-picker-dialog";
import { InfoField } from "@/components/shared/info-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { useAuthStore } from "@/lib/stores/auth-store";
import type { Equipment, Media, Pin, User } from "@pin/contracts/entities";
import type { EquipmentCondition } from "@pin/contracts/equipment";
import { ChevronRight, Package } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useUpdateScopeDialog } from "../hooks/use-update-scope-dialog";
import { LinkEquipmentDialog } from "./dialogs/link-equipment-dialog";
import { UpdateScopeDialog } from "./dialogs/update-scope-dialog";
import { ChecklistSection } from "./sections/checklist-section";
import { CompletionSection } from "./sections/completion-section";
import { DetailSection } from "./sections/detail-section";
import { FormSection } from "./sections/form-section";
import { PinAssignmentSection } from "./sections/pin-assignment-section";
import { PinDetailsMetadata } from "./sections/pin-details-metadata";
import { PinEquipmentSection } from "./sections/pin-equipment-section";
import { PinFollowersSection } from "./sections/pin-followers-section";
import { PinHeader } from "./sections/pin-header";
import { PinLocationSection } from "./sections/pin-location-section";

interface PinInfoTabProps {
  pin: Pin;
  allMediaItems: Media[];
  onMediaClick: (index: number) => void;
  updatePin: (params: {
    pinId: string;
    updateObject: {
      [key: string]: unknown;
    };
  }) => Promise<unknown>;
  changeStatus: (params: {
    pinId: string;
    status: string;
    updateScope?: "this_instance" | "this_and_future";
  }) => Promise<unknown>;
  reassign: (params: {
    pinId: string;
    assigneeId?: string | null;
    departmentId: string;
    updateScope?: "this_instance" | "this_and_future";
  }) => Promise<unknown>;
  isUpdatingPin: boolean;
  updateMedia: (params: {
    operation: "add" | "remove";
    mediaIds: string[];
  }) => Promise<unknown>;
  isUpdatingMedia: boolean;
  updateFollowers: (params: {
    pinId: string;
    followerIds: string[];
    updateScope?: "this_instance" | "this_and_future";
  }) => Promise<unknown>;
  isUpdatingFollowers: boolean;
  onRecurringClick?: () => void;
  reopenDialogOpen: boolean;
  setReopenDialogOpen: (open: boolean) => void;
}

export function PinInfoTab({
  pin,
  allMediaItems,
  onMediaClick,
  updatePin,
  changeStatus,
  reassign,
  isUpdatingPin,
  updateMedia,
  updateFollowers,
  isUpdatingFollowers,
  onRecurringClick,
  reopenDialogOpen,
  setReopenDialogOpen,
}: PinInfoTabProps) {
  const currentUser = useAuthStore((state) => state.user);
  const [reassignDialogOpen, setReassignDialogOpen] = useState(false);
  const [followersDialogOpen, setFollowersDialogOpen] = useState(false);
  const [attachmentsEditMode, setAttachmentsEditMode] = useState(false);
  const [locationDialogOpen, setLocationDialogOpen] = useState(false);
  const [equipmentDialogOpen, setEquipmentDialogOpen] = useState(false);
  const [removeEquipmentDialogOpen, setRemoveEquipmentDialogOpen] =
    useState(false);
  const [dueDateDialogOpen, setDueDateDialogOpen] = useState(false);
  const [projectDialogOpen, setProjectDialogOpen] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(
    null,
  );
  const [linkEquipmentDialogOpen, setLinkEquipmentDialogOpen] = useState(false);
  const [isLinkingEquipment, setIsLinkingEquipment] = useState(false);
  const updateScopeDialog = useUpdateScopeDialog({ pin });
  const movePinProject = useMovePinProject();
  const { updateCondition } = useEquipmentDetails(selectedEquipment?.id || "");
  const activeProject = pin.projects?.[0] ?? null;
  const canAssignProject = !pin.recurrenceId && !pin.recurrenceTemplate;

  const handleStatusChange = async (status: string) => {
    try {
      await changeStatus({ pinId: pin.id, status });
    } catch (error) {
      console.error("Failed to update status:", error);
    }
  };

  const handleReassign = async (assignee: AssigneeValue) => {
    await updateScopeDialog.executeWithScope(async (scope) => {
      try {
        await reassign({
          pinId: pin.id,
          assigneeId: assignee.user?.id || null,
          departmentId: assignee.assignedToDepartment.id,
          ...(scope && { updateScope: scope }),
        });
        setReassignDialogOpen(false);
      } catch (error) {
        console.error("Failed to reassign pin:", error);
      }
    });
  };

  const [claimDialogOpen, setClaimDialogOpen] = useState(false);

  const handleConfirmClaim = async () => {
    if (!currentUser?.departments?.[0]?.id) return;
    try {
      await reassign({
        pinId: pin.id,
        assigneeId: currentUser.id,
        departmentId: currentUser.departments[0].id,
      });
    } catch (error) {
      console.error("Failed to claim pin:", error);
    } finally {
      setClaimDialogOpen(false);
    }
  };

  const handleUploadComplete = async (newMedia: Media[]) => {
    try {
      await updateMedia({
        operation: "add",
        mediaIds: newMedia.map((m) => m.id!).filter(Boolean),
      });
    } catch (error) {
      console.error("Failed to add attachments:", error);
      throw error;
    }
  };

  const handleUpdateFollowers = async (followers: User[]) => {
    await updateScopeDialog.executeWithScope(async (scope) => {
      try {
        await updateFollowers({
          pinId: pin.id,
          followerIds: followers.map((f) => f.id),
          ...(scope && { updateScope: scope }),
        });
        setFollowersDialogOpen(false);
      } catch (error) {
        console.error("Failed to update followers:", error);
      }
    });
  };

  const handleRemoveMedia = async (mediaItem: Media) => {
    if (!mediaItem.id) return;

    try {
      await updateMedia({
        operation: "remove",
        mediaIds: [mediaItem.id],
      });
    } catch (error) {
      console.error("Failed to remove media:", error);
      throw error;
    }
  };

  const handleLocationUpdate = async (location: {
    coordinates: string;
    levelId: string;
    mappedinLocationId: string | null;
  }) => {
    await updateScopeDialog.executeWithScope(async (scope) => {
      try {
        await updatePin({
          pinId: pin.id,
          updateObject: {
            coordinates: location.coordinates,
            levelId: location.levelId,
            mappedinLocationId: location.mappedinLocationId,
            ...(scope && { updateScope: scope }),
          },
        });
        setLocationDialogOpen(false);
      } catch (error) {
        console.error("Failed to update location:", error);
      }
    });
  };

  const handleEquipmentRemove = async () => {
    await updateScopeDialog.executeWithScope(async (updateScope) => {
      try {
        await updatePin({
          pinId: pin.id,
          updateObject: {
            equipmentId: null,
            ...(updateScope && { updateScope }),
          },
        });
        setRemoveEquipmentDialogOpen(false);
      } catch (error) {
        console.error("Failed to remove equipment:", error);
      }
    });
  };

  const performEquipmentLink = async (
    equipment: Equipment,
    newCondition: EquipmentCondition | null,
    scope?: "this_instance" | "this_and_future",
  ) => {
    const hasEquipmentLocation = equipment.locationId && equipment.location;

    setIsLinkingEquipment(true);
    try {
      if (newCondition) {
        await updateCondition({ condition: newCondition });
      }

      const updateObject: {
        equipmentId: string;
        coordinates?: string | null;
        levelId?: string | null;
        mappedinLocationId?: string | null;
        updateScope?: "this_instance" | "this_and_future";
      } = {
        equipmentId: equipment.id,
        ...(scope && { updateScope: scope }),
      };

      if (hasEquipmentLocation && equipment.location) {
        updateObject.coordinates = equipment.coordinates || null;
        updateObject.levelId = equipment.levelId || null;
        updateObject.mappedinLocationId = equipment.location.mappedinLocationId;
      }

      await updatePin({
        pinId: pin.id,
        updateObject,
      });
      setLinkEquipmentDialogOpen(false);
      setEquipmentDialogOpen(false);
      setSelectedEquipment(null);
    } catch (error) {
      console.error("Failed to link equipment:", error);
    } finally {
      setIsLinkingEquipment(false);
    }
  };

  const handleLinkConditionConfirm = async (
    newCondition: EquipmentCondition | null,
  ) => {
    if (!selectedEquipment) return;

    if (pin.recurrenceId) {
      setLinkEquipmentDialogOpen(false);
      await updateScopeDialog.executeWithScope(async (scope) => {
        await performEquipmentLink(selectedEquipment, newCondition, scope);
      });
    } else {
      await performEquipmentLink(selectedEquipment, newCondition);
    }
  };

  const handleEquipmentSelect = (equipment: Equipment | null) => {
    if (!equipment) {
      setRemoveEquipmentDialogOpen(true);
      return;
    }

    setSelectedEquipment(equipment);
    setEquipmentDialogOpen(false);
    setLinkEquipmentDialogOpen(true);
  };

  const handleDueDateSave = async (date: Date) => {
    await updateScopeDialog.executeWithScope(async (scope) => {
      try {
        await updatePin({
          pinId: pin.id,
          updateObject: {
            dueDateTime: date.toISOString(),
            ...(scope && { updateScope: scope }),
          },
        });
        setDueDateDialogOpen(false);
      } catch (error) {
        console.error("Failed to update due date:", error);
      }
    });
  };

  const handleProjectAssignment = async (nextProjectId: string | null) => {
    try {
      await movePinProject.mutateAsync({
        pinId: pin.id,
        currentProjectId: activeProject?.id,
        nextProjectId,
      });
      setProjectDialogOpen(false);
    } catch (error) {
      console.error("Failed to update project assignment:", error);
    }
  };

  const currentAssignee: AssigneeValue | null = pin.assignee
    ? {
        user: pin.assignee,
        assignedToDepartment: pin.department,
      }
    : pin.department
      ? {
          department: pin.department,
          assignedToDepartment: pin.department,
        }
      : null;

  return (
    <>
      <PinHeader
        pin={pin}
        onStatusChange={handleStatusChange}
        onRecurringClick={onRecurringClick}
        isUpdatingPin={isUpdatingPin}
      />

      {pin.completion && (
        <CompletionSection
          completion={pin.completion}
          allMediaItems={allMediaItems}
          onMediaClick={onMediaClick}
        />
      )}

      <PinAssignmentSection
        pin={pin}
        onReassignClick={() => setReassignDialogOpen(true)}
        onClaimClick={() => setClaimDialogOpen(true)}
      />

      <PinLocationSection
        pin={pin}
        onEditClick={() => setLocationDialogOpen(true)}
      />

      <DetailSection
        title="Part of Project"
        action={
          canAssignProject ? (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setProjectDialogOpen(true)}
            >
              {activeProject ? "Manage" : "Assign"}
            </Button>
          ) : undefined
        }
      >
        {activeProject ? (
          <Link
            href={`/projects/${activeProject.id}`}
            className="block rounded-lg border bg-muted/30 px-4 py-3 transition-colors hover:bg-muted/50"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-foreground">
                  {activeProject.title}
                </div>
                {activeProject.description ? (
                  <div className="mt-1 text-xs text-muted-foreground">
                    {activeProject.description}
                  </div>
                ) : null}
                {activeProject.targetDate ? (
                  <div className="mt-1 text-xs text-muted-foreground">
                    Project due{" "}
                    {new Date(activeProject.targetDate).toLocaleDateString()}
                  </div>
                ) : null}
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground/70" />
            </div>
            <div className="mt-2 text-[11px] text-muted-foreground/80 italic">
              Due date and description above reflect the project, not this pin.
            </div>
          </Link>
        ) : (
          <div className="rounded-lg border border-dashed px-4 py-3 text-sm text-muted-foreground">
            {canAssignProject
              ? "This pin is not currently assigned to a project."
              : "Recurring pins cannot be assigned to projects."}
          </div>
        )}
      </DetailSection>

      <ChecklistSection pin={pin} items={pin.checklistItems || []} />

      <FormSection
        pinId={pin.id}
        formFields={pin.formFields || []}
        readonly={false}
        isRecurringPin={!!pin.recurrenceId}
        isParentPin={!!pin.recurrenceTemplate}
        dueDateTime={pin.dueDateTime}
      />

      <PinEquipmentSection
        pin={pin}
        onEditClick={() => setEquipmentDialogOpen(true)}
      />

      {pin.inventory && (
        <DetailSection
          title="Inventory"
          headerClassName="text-muted-foreground font-normal"
        >
          <Link
            href={`/inventory/${pin.inventory.id}`}
            className="flex items-center justify-between hover:bg-muted/50 -mx-4 -mb-4 px-4 py-3 rounded-b-lg transition-colors"
          >
            <InfoField
              icon={<Package className="w-5 h-5" />}
              color="green"
              iconSize="md"
            >
              <span className="text-sm font-medium text-foreground block">
                {pin.inventory.name}
              </span>
              {pin.inventory.category?.name && (
                <span className="text-xs text-muted-foreground">
                  {pin.inventory.category.name}
                </span>
              )}
            </InfoField>
            <ChevronRight className="w-5 h-5 text-muted-foreground/70" />
          </Link>
        </DetailSection>
      )}

      <DetailSection
        title="Attachments"
        count={pin.media.length}
        action={
          pin.media.length > 0 && (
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
          media={pin.media}
          onMediaClick={onMediaClick}
          allMediaItems={allMediaItems}
          onUploadComplete={handleUploadComplete}
          onRemove={handleRemoveMedia}
          isEditMode={attachmentsEditMode}
          readonly={false}
        />
      </DetailSection>

      <PinDetailsMetadata
        pin={pin}
        onDueDateOpen={() => setDueDateDialogOpen(true)}
      />

      <PinFollowersSection
        pin={pin}
        onEditClick={() => setFollowersDialogOpen(true)}
      />

      <Dialog open={reopenDialogOpen} onOpenChange={setReopenDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Re-open Pin</DialogTitle>
            <DialogDescription>
              Are you sure you want to re-open this pin? This will remove the
              completion status.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setReopenDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={async () => {
                await handleStatusChange("TODO");
                setReopenDialogOpen(false);
              }}
              disabled={isUpdatingPin}
            >
              {isUpdatingPin && <Spinner className="h-4 w-4 mr-2" />}
              Re-open Pin
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AssigneeSelectorDialog
        open={reassignDialogOpen}
        onOpenChange={setReassignDialogOpen}
        value={currentAssignee}
        onSelect={handleReassign}
        title="Reassign Pin"
      />

      <Dialog open={claimDialogOpen} onOpenChange={setClaimDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign to me</DialogTitle>
            <DialogDescription>
              Are you sure you want to assign this pin to yourself?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setClaimDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirmClaim}>Assign</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <UpdateScopeDialog
        open={updateScopeDialog.isOpen}
        onOpenChange={(open) => !open && updateScopeDialog.handleCancel()}
        onConfirm={updateScopeDialog.handleConfirm}
        instanceDate={updateScopeDialog.dueDateTime}
      />

      <DueDateDialog
        open={dueDateDialogOpen}
        onOpenChange={setDueDateDialogOpen}
        value={pin.dueDateTime ? new Date(pin.dueDateTime) : null}
        onSave={handleDueDateSave}
        isLoading={isUpdatingPin}
      />

      <FollowersDialog
        open={followersDialogOpen}
        onOpenChange={setFollowersDialogOpen}
        value={pin.followers || []}
        onSave={handleUpdateFollowers}
        isLoading={isUpdatingFollowers}
      />

      {projectDialogOpen ? (
        <ProjectSelectorDialog
          open={projectDialogOpen}
          onOpenChange={setProjectDialogOpen}
          initialProjectId={activeProject?.id ?? null}
          confirmLabel="Update Project"
          isSubmitting={movePinProject.isPending}
          onConfirm={handleProjectAssignment}
        />
      ) : null}

      <LocationPickerDialog
        open={locationDialogOpen}
        onOpenChange={setLocationDialogOpen}
        onSubmit={handleLocationUpdate}
        marker={{
          type: "pin",
          department: currentAssignee?.assignedToDepartment,
        }}
        isSubmitting={isUpdatingPin}
        submitButtonText="Update Location"
      />

      <EquipmentSelectorDialog
        open={equipmentDialogOpen}
        onOpenChange={setEquipmentDialogOpen}
        onSelect={handleEquipmentSelect}
        currentEquipment={pin.equipment || null}
        locationId={pin.levelId || undefined}
      />

      <Dialog
        open={removeEquipmentDialogOpen}
        onOpenChange={setRemoveEquipmentDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove Equipment</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove {pin.equipment?.name} from this
              pin?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRemoveEquipmentDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleEquipmentRemove}
              disabled={isUpdatingPin}
            >
              {isUpdatingPin && <Spinner className="h-4 w-4 mr-2" />}
              Remove
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <LinkEquipmentDialog
        open={linkEquipmentDialogOpen}
        onOpenChange={(open) => {
          setLinkEquipmentDialogOpen(open);
          if (!open) {
            setSelectedEquipment(null);
          }
        }}
        equipment={selectedEquipment}
        onConfirm={handleLinkConditionConfirm}
        isSubmitting={isLinkingEquipment}
      />
    </>
  );
}
