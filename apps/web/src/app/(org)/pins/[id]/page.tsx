"use client";

import { useEquipmentDetails } from "@/components/equipment/hooks/use-equipment-details";
import { PageShell } from "@/components/layout/page-shell";
import { DeletePinDialog } from "@/components/pins/details/dialogs/delete-pin-dialog";
import { EditTitleDialog } from "@/components/pins/details/dialogs/edit-title-dialog";
import { ManageGroupDialog } from "@/components/pins/details/dialogs/manage-group-dialog";
import { MarkCompleteDialog } from "@/components/pins/details/dialogs/mark-complete-dialog";
import { PinChatTab } from "@/components/pins/details/pin-chat-tab";
import { PinDetailsHeader } from "@/components/pins/details/pin-details-header";
import { PinInfoTab } from "@/components/pins/details/pin-info-tab";
import { usePinChatUnread } from "@/components/pins/hooks/use-pin-chat-unread";
import { usePinDetails } from "@/components/pins/hooks/use-pin-details";
import {
  useCreatePinGroup,
  usePinGroups,
  useUpdatePinGroup,
} from "@/components/pins/hooks/use-pin-groups";
import { downloadPinPdf } from "@/components/pins/utils/download-pdf";
import { SeriesManagementSheet } from "@/components/series/series-management-sheet";
import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { MediaViewer } from "@/components/shared/media/media-viewer";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { useAlert } from "@/hooks/use-alert";
import { useAuthStore } from "@/lib/stores/auth-store";
import { cn } from "@/lib/utils";
import { useRouter, useSearchParams } from "next/navigation";
import { use, useState } from "react";
import { toast } from "sonner";
import { useChatContext } from "stream-chat-react";

export default function PinDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromMap = searchParams.get("from") === "map";

  const {
    pin,
    isLoading,
    isFetching,
    error,
    updatePin,
    changeStatus,
    reassign,
    isUpdatingPin,
    resolve,
    isResolving,
    updateFollowers,
    amIFollower,
    isUpdatingFollowers,
    updateMedia,
    isUpdatingMedia,
    deletePin,
    isDeletingPin,
  } = usePinDetails(id);

  const { updateCondition } = useEquipmentDetails(pin?.equipment?.id ?? "");

  const [activeTab, setActiveTab] = useState("info");
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(
    null,
  );
  const [recurringSheetOpen, setRecurringSheetOpen] = useState(false);
  const [markCompleteDialogOpen, setMarkCompleteDialogOpen] = useState(false);
  const [reopenDialogOpen, setReopenDialogOpen] = useState(false);

  // Chat unread count
  const { client } = useChatContext();
  const chatUnreadCount = usePinChatUnread(client, id);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [manageGroupDialogOpen, setManageGroupDialogOpen] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);

  const { data: groups = [], refetch: refetchGroups } = usePinGroups();
  const updatePinGroupMutation = useUpdatePinGroup();
  const createGroupMutation = useCreatePinGroup();
  const { showAlert } = useAlert();

  const pinMediaItems =
    pin?.media.filter(
      (m) =>
        m.mimeType?.startsWith("image/") || m.mimeType?.startsWith("video/"),
    ) || [];

  const completionMedia =
    pin?.completion?.media?.filter(
      (m) =>
        m.mimeType?.startsWith("image/") || m.mimeType?.startsWith("video/"),
    ) || [];

  const allMediaItems = [...pinMediaItems, ...completionMedia];

  const handleMediaClick = (index: number) => {
    setSelectedImageIndex(index);
  };

  const currentUser = useAuthStore((state) => state.user);

  const handleToggleFollow = async () => {
    if (!currentUser || !pin) return;

    try {
      const currentFollowerIds = pin.followers?.map((f) => f.id) || [];
      const newFollowerIds = amIFollower
        ? currentFollowerIds.filter((fId) => fId !== currentUser.id)
        : [...currentFollowerIds, currentUser.id];

      await updateFollowers({
        pinId: pin.id,
        followerIds: newFollowerIds,
      });
    } catch (error) {
      console.error("Failed to toggle follow:", error);
    }
  };

  const handleTogglePriority = async () => {
    if (!pin) return;

    try {
      await updatePin({
        pinId: pin.id,
        updateObject: {
          urgent: !pin.urgent,
        },
      });
    } catch (error) {
      console.error("Failed to toggle priority:", error);
    }
  };

  const handleShare = async () => {
    if (!pin) return;

    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      showAlert("Link copied to clipboard");
    } catch (error) {
      console.error("Failed to copy link:", error);
      showAlert("Failed to copy link", "destructive");
    }
  };

  const handleExportPdf = () => {
    if (!pin) return;
    toast.promise(downloadPinPdf(pin.id, pin.title), {
      loading: "Generating PDF...",
      success: "PDF downloaded",
      error: "Failed to export PDF",
    });
  };

  const handleEditTitleDescription = () => {
    if (!pin) return;
    setEditTitle(pin.title);
    setEditDescription(pin.description || "");
    setEditDialogOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!pin) return;

    try {
      await updatePin({
        pinId: pin.id,
        updateObject: {
          title: editTitle,
          description: editDescription,
        },
      });
      setEditDialogOpen(false);
    } catch (error) {
      console.error("Failed to update pin:", error);
    }
  };

  const handleManageGroup = () => {
    if (!pin) return;
    setSelectedGroupId(pin.pinGroup?.id || null);
    setManageGroupDialogOpen(true);
  };

  const handleSaveGroup = async () => {
    if (!pin) return;

    const currentGroupId = pin.pinGroup?.id || null;
    if (selectedGroupId === currentGroupId) {
      setManageGroupDialogOpen(false);
      return;
    }

    try {
      if (selectedGroupId === null && currentGroupId) {
        await updatePinGroupMutation.mutateAsync({
          id: currentGroupId,
          data: { removePinIds: [pin.id] },
        });
        showAlert("Removed from group", "default");
      } else if (selectedGroupId) {
        await updatePinGroupMutation.mutateAsync({
          id: selectedGroupId,
          data: { addPinIds: [pin.id] },
        });
        showAlert("Added to group", "default");
      }

      setManageGroupDialogOpen(false);
    } catch (error) {
      showAlert(
        error instanceof Error ? error.message : "Failed to update group",
        "destructive",
      );
    }
  };

  const handleCreateGroup = async (title: string, description: string) => {
    if (!title.trim()) {
      showAlert("Group title is required", "destructive");
      return;
    }

    try {
      const newGroup = await createGroupMutation.mutateAsync({
        title: title.trim(),
        description: description.trim() || undefined,
      });

      await refetchGroups();
      setSelectedGroupId(newGroup.id);
      showAlert("Group created successfully", "default");
    } catch (error) {
      showAlert(
        error instanceof Error ? error.message : "Failed to create group",
        "destructive",
      );
    }
  };

  const handleDelete = async () => {
    if (!pin) return;
    const deletedPinId = pin.id;
    try {
      await deletePin(deletedPinId);
      setDeleteDialogOpen(false);
      router.push("/pins");
      toast.success("Pin deleted", {
        action: {
          label: "Undo",
          onClick: async () => {
            try {
              await updatePin({
                pinId: deletedPinId,
                updateObject: { deletedAt: null },
              });
              toast.success("Pin restored");
              router.push(`/pins/${deletedPinId}`);
            } catch {
              toast.error("Failed to restore pin");
            }
          },
        },
      });
    } catch (error) {
      showAlert(
        error instanceof Error ? error.message : "Failed to delete pin",
        "destructive",
      );
    }
  };

  return (
    <>
      <PageShell>
        <PinDetailsHeader
          pin={pin}
          fromMap={fromMap}
          isFetching={isFetching}
          isLoading={isLoading}
          amIFollower={amIFollower}
          isUpdatingFollowers={isUpdatingFollowers}
          isUpdatingPin={isUpdatingPin}
          isResolving={isResolving}
          onToggleFollow={handleToggleFollow}
          onMarkComplete={() => setMarkCompleteDialogOpen(true)}
          onReopen={() => setReopenDialogOpen(true)}
          onShare={handleShare}
          onTogglePriority={handleTogglePriority}
          onEditTitleDescription={handleEditTitleDescription}
          onManageGroup={handleManageGroup}
          onViewLogs={() => router.push(`/pins/${id}/logs`)}
          onDelete={() => setDeleteDialogOpen(true)}
          onExportPdf={handleExportPdf}
        />

        <div className="flex-1 overflow-hidden flex flex-col">
          {error && (
            <div className="flex items-center justify-center h-full">
              <p className="text-destructive">Failed to load pin details</p>
            </div>
          )}

          {isLoading && !pin && (
            <div className="flex items-center justify-center h-full">
              <Spinner className="h-8 w-8" />
            </div>
          )}

          {pin && (
            <>
              <div className="bg-surface border-b shrink-0">
                {pin.department && (
                  <div className="pt-4 pb-2 px-4 flex items-center gap-3">
                    <DepartmentIcon
                      department={pin.department}
                      containerSize={48}
                      size={24}
                    />
                    <div>
                      <p className="font-medium">{pin.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {pin.department.name}
                      </p>
                    </div>
                  </div>
                )}
                <div className="flex gap-1">
                  {[
                    { id: "info", label: "Info", badge: null },
                    { id: "chat", label: "Chat", badge: chatUnreadCount },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        "px-4 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2",
                        activeTab === tab.id
                          ? "border-foreground text-foreground"
                          : "border-transparent text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {tab.label}
                      {tab.badge !== null && tab.badge > 0 && (
                        <Badge
                          variant="default"
                          className="bg-blue-600 hover:bg-blue-700 text-white text-xs h-5 px-2"
                        >
                          {tab.badge}
                        </Badge>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div
                className={cn(
                  "overflow-y-auto flex-1",
                  activeTab === "chat" ? "" : "p-4 pt-10 pb-16",
                )}
              >
                {activeTab === "chat" ? (
                  <div className="h-full">
                    <PinChatTab pinId={id} />
                  </div>
                ) : (
                  <div className="max-w-2xl mx-auto space-y-4">
                    {activeTab === "info" && (
                      <PinInfoTab
                        pin={pin}
                        allMediaItems={allMediaItems}
                        onMediaClick={handleMediaClick}
                        updatePin={updatePin}
                        changeStatus={changeStatus}
                        reassign={reassign}
                        isUpdatingPin={isUpdatingPin}
                        updateMedia={updateMedia}
                        isUpdatingMedia={isUpdatingMedia}
                        updateFollowers={updateFollowers}
                        isUpdatingFollowers={isUpdatingFollowers}
                        onRecurringClick={() => setRecurringSheetOpen(true)}
                        reopenDialogOpen={reopenDialogOpen}
                        setReopenDialogOpen={setReopenDialogOpen}
                      />
                    )}
                  </div>
                )}
              </div>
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
        mediaItems={allMediaItems}
        selectedIndex={selectedImageIndex}
        onIndexChange={setSelectedImageIndex}
      />

      {pin && (pin.recurrence || pin.recurrenceTemplate) && (
        <SeriesManagementSheet
          open={recurringSheetOpen}
          onOpenChange={setRecurringSheetOpen}
          pin={pin}
        />
      )}

      <EditTitleDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        title={editTitle}
        description={editDescription}
        onTitleChange={setEditTitle}
        onDescriptionChange={setEditDescription}
        onSave={handleSaveEdit}
        isLoading={isUpdatingPin}
      />

      <ManageGroupDialog
        open={manageGroupDialogOpen}
        onOpenChange={setManageGroupDialogOpen}
        pin={pin}
        groups={groups}
        selectedGroupId={selectedGroupId}
        onSelectGroup={setSelectedGroupId}
        onSaveGroup={handleSaveGroup}
        onCreateGroup={handleCreateGroup}
        isUpdating={updatePinGroupMutation.isPending}
        isCreating={createGroupMutation.isPending}
      />

      <DeletePinDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onDelete={handleDelete}
        isDeleting={isDeletingPin}
      />

      {pin && (
        <MarkCompleteDialog
          open={markCompleteDialogOpen}
          onOpenChange={setMarkCompleteDialogOpen}
          onSubmit={async ({ equipmentCondition, ...data }) => {
            if (equipmentCondition && pin.equipment) {
              await updateCondition({ condition: equipmentCondition });
            }
            await resolve({
              pinId: pin.id,
              ...data,
            });
          }}
          pinTitle={pin.title}
          equipment={pin.equipment}
        />
      )}
    </>
  );
}
