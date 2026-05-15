"use client";

import { CloseIncidentDialog } from "@/components/incidents/details/dialogs/close-incident-dialog";
import { IncidentChatTab } from "@/components/incidents/details/incident-chat-tab";
import { IncidentDetailsHeader } from "@/components/incidents/details/incident-details-header";
import { IncidentInfoTab } from "@/components/incidents/details/incident-info-tab";
import { IncidentReportTab } from "@/components/incidents/details/incident-report-tab";
import { useIncidentDetails } from "@/components/incidents/hooks/use-incident-details";
import { downloadIncidentPdf } from "@/components/incidents/utils/download-pdf";
import { PageShell } from "@/components/layout/page-shell";
import { EditTitleDialog } from "@/components/pins/details/dialogs/edit-title-dialog";
import { MediaViewer } from "@/components/shared/media/media-viewer";
import { Spinner } from "@/components/ui/spinner";
import { useAlert } from "@/hooks/use-alert";
import { INCIDENT_STATUS_ORDER } from "@/lib/constants/incident-status";
import { useAuthStore } from "@/lib/stores/auth-store";
import { cn } from "@/lib/utils";
import { useRouter, useSearchParams } from "next/navigation";
import { use, useState } from "react";
import { FaShieldAlt } from "react-icons/fa";
import { toast } from "sonner";

export default function IncidentDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();

  const {
    incident,
    reports,
    isLoading,
    isFetching,
    error,
    updateIncident,
    isUpdatingIncident,
    changeStatus,
    isChangingStatus,
    closeIncident,
    isClosingIncident,
    updateMedia,
    updateFollowers,
    isUpdatingFollowers,
    amIFollower,
  } = useIncidentDetails(id);

  const tabFromUrl = searchParams?.get("tab");
  const activeTab =
    tabFromUrl && ["info", "report", "chat"].includes(tabFromUrl)
      ? tabFromUrl
      : "info";

  const handleTabChange = (tabId: string) => {
    const params = new URLSearchParams(searchParams?.toString());
    params.set("tab", tabId);
    router.push(`/incidents/${id}?${params.toString()}`);
  };
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(
    null,
  );
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [closeDialogOpen, setCloseDialogOpen] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const { showAlert } = useAlert();
  const currentUser = useAuthStore((state) => state.user);

  const allMediaItems =
    incident?.media.filter(
      (m) =>
        m.mimeType?.startsWith("image/") || m.mimeType?.startsWith("video/"),
    ) || [];

  const handleMediaClick = (index: number) => {
    setSelectedImageIndex(index);
  };

  const handleToggleFollow = async () => {
    if (!currentUser || !incident) return;

    const currentFollowerIds = incident.followers?.map((f) => f.id) || [];
    const newFollowerIds = amIFollower
      ? currentFollowerIds.filter((fId) => fId !== currentUser.id)
      : [...currentFollowerIds, currentUser.id];

    await updateFollowers({
      incidentId: incident.id,
      followerIds: newFollowerIds,
    });
  };

  const handleAdvanceStatus = async () => {
    if (!incident) return;

    const currentIndex = INCIDENT_STATUS_ORDER.indexOf(incident.status);
    if (currentIndex < INCIDENT_STATUS_ORDER.length - 1) {
      const nextStatus = INCIDENT_STATUS_ORDER[currentIndex + 1];
      await changeStatus({ incidentId: incident.id, status: nextStatus });
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      showAlert("Link copied to clipboard");
    } catch {
      showAlert("Failed to copy link", "destructive");
    }
  };

  const handleExportPdf = () => {
    if (!incident) return;
    toast.promise(downloadIncidentPdf(incident.id, incident.caseId), {
      loading: "Generating PDF...",
      success: "PDF downloaded",
      error: "Failed to export PDF",
    });
  };

  const handleEditTitleDescription = () => {
    if (!incident) return;
    setEditTitle(incident.title);
    setEditDescription(incident.description || "");
    setEditDialogOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!incident) return;

    await updateIncident({
      incidentId: incident.id,
      updateObject: {
        title: editTitle,
        description: editDescription,
      },
    });
    setEditDialogOpen(false);
  };

  const handleCloseIncident = async (followerIds: string[]) => {
    if (!incident) return;
    await closeIncident({
      incidentId: incident.id,
      followerIds,
    });
    setCloseDialogOpen(false);
  };

  return (
    <>
      <PageShell>
        <IncidentDetailsHeader
          incident={incident}
          isFetching={isFetching}
          isLoading={isLoading}
          amIFollower={amIFollower}
          isUpdatingFollowers={isUpdatingFollowers}
          isChangingStatus={isChangingStatus}
          onToggleFollow={handleToggleFollow}
          onAdvanceStatus={handleAdvanceStatus}
          onShare={handleShare}
          onEditTitleDescription={handleEditTitleDescription}
          onCloseIncident={() => setCloseDialogOpen(true)}
          onViewLogs={() => router.push(`/incidents/${id}/logs`)}
          onExportPdf={handleExportPdf}
        />

        <div className="flex-1 overflow-hidden flex flex-col">
          {error && (
            <div className="flex items-center justify-center h-full">
              <p className="text-destructive">
                Failed to load incident details
              </p>
            </div>
          )}

          {isLoading && !incident && (
            <div className="flex items-center justify-center h-full">
              <Spinner className="h-8 w-8" />
            </div>
          )}

          {incident && (
            <>
              <div className="bg-surface border-b shrink-0">
                <div className="pt-4 pb-2 px-4 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-red-500/10 flex items-center justify-center">
                    <FaShieldAlt className="w-6 h-6 text-red-600 dark:text-red-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">
                      {incident.title}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-muted-foreground">
                        {incident.caseId}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-1">
                  {[
                    { id: "info", label: "Info" },
                    { id: "report", label: "Reports" },
                    { id: "chat", label: "Chat" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => handleTabChange(tab.id)}
                      className={cn(
                        "px-4 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2",
                        activeTab === tab.id
                          ? "border-foreground text-foreground"
                          : "border-transparent text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {tab.label}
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
                    <IncidentChatTab incidentId={id} />
                  </div>
                ) : (
                  <div className="max-w-2xl mx-auto space-y-4">
                    {activeTab === "info" && (
                      <IncidentInfoTab
                        incident={incident}
                        allMediaItems={allMediaItems}
                        onMediaClick={handleMediaClick}
                        changeStatus={changeStatus}
                        isChangingStatus={isChangingStatus}
                        updateIncident={updateIncident}
                        isUpdatingIncident={isUpdatingIncident}
                        updateMedia={updateMedia}
                        updateFollowers={updateFollowers}
                        isUpdatingFollowers={isUpdatingFollowers}
                      />
                    )}

                    {activeTab === "report" && (
                      <IncidentReportTab incidentId={id} reports={reports} />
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

      <EditTitleDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        title={editTitle}
        description={editDescription}
        onTitleChange={setEditTitle}
        onDescriptionChange={setEditDescription}
        onSave={handleSaveEdit}
        isLoading={isUpdatingIncident}
      />

      <CloseIncidentDialog
        open={closeDialogOpen}
        onOpenChange={setCloseDialogOpen}
        onClose={handleCloseIncident}
        isLoading={isClosingIncident}
        currentFollowers={incident?.followers || []}
      />
    </>
  );
}
