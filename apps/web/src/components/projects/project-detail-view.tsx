"use client";

import { AttachmentsSection } from "@/components/shared/attachments";
import { PinCard } from "@/components/shared/cards/pin-card";
import { FollowersDialog } from "@/components/shared/dialogs/followers-dialog";
import { HeaderButton } from "@/components/shared/header-button";
import { MediaViewer } from "@/components/shared/media/media-viewer";
import { SearchInput } from "@/components/shared/search-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { useHasPermission } from "@/hooks/use-auth-access";
import { useAuthStore } from "@/lib/stores";
import { cn, formatDate, getFullName } from "@/lib/utils";
import type {
  Media,
  Project,
  ProjectCategory,
  ProjectMedia,
} from "@pin/contracts/entities";
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  Edit3,
  FileText,
  FolderInput,
  FolderKanban,
  History,
  MoreVertical,
  Paperclip,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  useAddPinsToProject,
  useAvailablePinsForProject,
  useCreateProjectCategory,
  useDeleteProject,
  useDeleteProjectCategory,
  useProjectDetails,
  useProjectFollowers,
  useProjectGroupedPins,
  useProjectMedia,
  useProjectPinsSearch,
  useRemovePinsFromProject,
  useUpdateProject,
  useUpdateProjectCategory,
  useUpdateProjectFollowers,
  useUpdateProjectMedia,
} from "./hooks";
import { ProjectFollowersSection } from "./project-followers-section";

type DetailTab = "pins" | "documents";

function formatFileSize(bytes?: number | null): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getProgress(project?: Project | null) {
  const totalPins = project?.totalPins ?? 0;
  const totalCompletePins = project?.totalCompletePins ?? 0;
  const progress =
    totalPins === 0 ? 0 : Math.floor((totalCompletePins / totalPins) * 100);

  return { totalPins, totalCompletePins, progress };
}

function ProjectStatusBadge({ status }: { status: Project["status"] }) {
  const isCompleted = status === "COMPLETED";

  return (
    <Badge
      variant="outline"
      className={cn(
        isCompleted
          ? "bg-green-500/10 text-green-700 border-green-500/20"
          : "bg-blue-500/10 text-blue-700 border-blue-500/20",
      )}
    >
      {isCompleted ? "Completed" : "Active"}
    </Badge>
  );
}

interface CategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  category?: ProjectCategory | null;
}

function ProjectCategoryDialog({
  open,
  onOpenChange,
  projectId,
  category,
}: CategoryDialogProps) {
  const createCategory = useCreateProjectCategory(projectId);
  const updateCategory = useUpdateProjectCategory(projectId);
  const [name, setName] = useState(category?.name ?? "");
  const [color, setColor] = useState(category?.color ?? "#3B82F6");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPinIds, setSelectedPinIds] = useState<string[]>(
    category?.pins?.map((pin) => pin.id) ?? [],
  );

  const { data: pinResults, isLoading } = useProjectPinsSearch(
    projectId,
    searchQuery,
    0,
    100,
  );

  const togglePin = (pinId: string) => {
    setSelectedPinIds((prev) =>
      prev.includes(pinId)
        ? prev.filter((id) => id !== pinId)
        : [...prev, pinId],
    );
  };

  const isSubmitting = createCategory.isPending || updateCategory.isPending;

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error("Category name is required");
      return;
    }

    if (category?.id) {
      await updateCategory.mutateAsync({
        categoryId: category.id,
        data: {
          name: name.trim(),
          color,
          pinIds: selectedPinIds,
        },
      });
    } else {
      const created = await createCategory.mutateAsync({
        name: name.trim(),
        color,
      });
      if (selectedPinIds.length > 0) {
        await updateCategory.mutateAsync({
          categoryId: created.id,
          data: {
            name: name.trim(),
            color,
            pinIds: selectedPinIds,
          },
        });
      }
    }

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>
            {category ? "Edit Category" : "Create Category"}
          </DialogTitle>
          <DialogDescription>
            Organize project pins into meaningful groups.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 overflow-y-auto pr-1">
          <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Color</Label>
              <Input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Assign pins</Label>
            <div className="flex items-center border rounded-md px-3">
              <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search pins in this project..."
                className="border-0 focus-visible:ring-0 px-0"
              />
            </div>
            <div className="rounded-lg border max-h-72 overflow-y-auto">
              {isLoading ? (
                <div className="flex items-center justify-center py-10">
                  <Spinner className="h-5 w-5" />
                </div>
              ) : pinResults?.data.length ? (
                pinResults.data.map((pin) => (
                  <label
                    key={pin.id}
                    className="flex items-center gap-3 px-4 py-3 border-b last:border-b-0 hover:bg-muted/40 cursor-pointer"
                  >
                    <Checkbox
                      checked={selectedPinIds.includes(pin.id)}
                      onCheckedChange={() => togglePin(pin.id)}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-sm truncate">
                        {pin.title}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {pin.location?.name || "No location"}
                      </div>
                    </div>
                  </label>
                ))
              ) : (
                <div className="py-10 text-center text-sm text-muted-foreground">
                  No project pins found
                </div>
              )}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSubmitting}>
            {isSubmitting ? (
              <Spinner className="h-4 w-4" />
            ) : category ? (
              "Save"
            ) : (
              "Create"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface AddExistingPinsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  category?: ProjectCategory | null;
}

function AddExistingPinsDialog({
  open,
  onOpenChange,
  projectId,
  category,
}: AddExistingPinsDialogProps) {
  const [query, setQuery] = useState("");
  const [selectedPinIds, setSelectedPinIds] = useState<string[]>([]);
  const addPins = useAddPinsToProject(projectId);
  const updateCategory = useUpdateProjectCategory(projectId);
  const { data, isLoading } = useAvailablePinsForProject(
    projectId,
    query,
    0,
    25,
  );
  const items = data?.data ?? [];

  const togglePin = (pinId: string) => {
    setSelectedPinIds((prev) =>
      prev.includes(pinId)
        ? prev.filter((id) => id !== pinId)
        : [...prev, pinId],
    );
  };

  const handleSave = async () => {
    if (selectedPinIds.length === 0) {
      onOpenChange(false);
      return;
    }
    await addPins.mutateAsync(selectedPinIds);
    if (category && category.id !== "uncategorized") {
      const existingIds = (category.pins ?? []).map((p) => p.id);
      const nextIds = Array.from(new Set([...existingIds, ...selectedPinIds]));
      await updateCategory.mutateAsync({
        categoryId: category.id,
        data: { name: category.name, color: category.color, pinIds: nextIds },
      });
    }
    setSelectedPinIds([]);
    setQuery("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>
            {category
              ? `Add Existing Pins to ${category.name}`
              : "Add Existing Pins"}
          </DialogTitle>
          <DialogDescription>
            Attach pins that already exist. Recurring pins can&apos;t be added
            to projects.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 overflow-y-auto pr-1">
          <div className="flex items-center border rounded-md px-3">
            <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search pins..."
              className="border-0 focus-visible:ring-0 px-0"
            />
          </div>

          <div className="rounded-lg border max-h-80 overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center py-10">
                <Spinner className="h-5 w-5" />
              </div>
            ) : items.length ? (
              items.map((pin) => (
                <label
                  key={pin.id}
                  className="flex items-center gap-3 px-4 py-3 border-b last:border-b-0 hover:bg-muted/40 cursor-pointer"
                >
                  <Checkbox
                    checked={selectedPinIds.includes(pin.id)}
                    onCheckedChange={() => togglePin(pin.id)}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-sm truncate">
                      {pin.title}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {pin.location?.name || "No location"}
                    </div>
                  </div>
                  {pin.status ? (
                    <Badge variant="secondary" className="shrink-0">
                      {pin.status}
                    </Badge>
                  ) : null}
                </label>
              ))
            ) : (
              <div className="py-10 text-center text-sm text-muted-foreground">
                {query.trim()
                  ? `No matching pins found for "${query}"`
                  : "No pins available to add."}
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={addPins.isPending}>
            {addPins.isPending ? <Spinner className="h-4 w-4" /> : "Add Pins"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface DocumentsTabProps {
  projectId: string;
  canEdit: boolean;
  uploadDialogOpen: boolean;
  onUploadDialogOpenChange: (open: boolean) => void;
}

function ProjectDocumentsTab({
  projectId,
  canEdit,
  uploadDialogOpen,
  onUploadDialogOpenChange,
}: DocumentsTabProps) {
  const { data: media = [], isLoading } = useProjectMedia(projectId);
  const updateProjectMedia = useUpdateProjectMedia(projectId);
  const [documentPendingRemoval, setDocumentPendingRemoval] =
    useState<ProjectMedia | null>(null);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  const explicitDocuments = useMemo(
    () => media.filter((item) => item.source !== "pin"),
    [media],
  );
  const inheritedDocuments = useMemo(
    () => media.filter((item) => item.source === "pin"),
    [media],
  );

  const imageMedia = useMemo(
    () =>
      explicitDocuments.filter(
        (item) =>
          item.mimeType?.startsWith("image/") ||
          item.mimeType?.startsWith("video/"),
      ),
    [explicitDocuments],
  );

  const renderDocumentRow = (item: ProjectMedia, explicit: boolean) => {
    const isImageLike =
      item.mimeType?.startsWith("image/") ||
      item.mimeType?.startsWith("video/");
    const imageIndex = imageMedia.findIndex(
      (mediaItem) => mediaItem.id === item.id,
    );
    const openDocument = () => {
      if (isImageLike && imageIndex >= 0) {
        setViewerIndex(imageIndex);
        return;
      }

      window.open(item.url, "_blank");
    };

    return (
      <div
        key={item.id ?? item.url}
        role="button"
        tabIndex={0}
        onClick={openDocument}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openDocument();
          }
        }}
        className="rounded-lg border bg-surface px-4 py-3 flex items-center gap-3 cursor-pointer transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
          <FileText className="h-5 w-5 text-blue-600" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="font-medium text-sm truncate">
            {item.fileName || "Untitled document"}
          </div>
          <div className="text-xs text-muted-foreground mt-1 flex items-center gap-2 flex-wrap">
            {item.fileSize ? (
              <span>{formatFileSize(item.fileSize)}</span>
            ) : null}
            {item.mimeType ? (
              <Badge variant="secondary">
                {item.mimeType.split("/").pop()}
              </Badge>
            ) : null}
            {item.uploadedBy ? (
              <span>{getFullName(item.uploadedBy)}</span>
            ) : null}
          </div>
        </div>

        {explicit && canEdit ? (
          <div
            className="shrink-0"
            onClick={(event) => event.stopPropagation()}
            onPointerDown={(event) => event.stopPropagation()}
          >
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={(event) => event.stopPropagation()}
                  onPointerDown={(event) => event.stopPropagation()}
                >
                  <MoreVertical className="h-4 w-4" />
                  <span className="sr-only">Document actions</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-40"
                onClick={(event) => event.stopPropagation()}
              >
                <DropdownMenuItem
                  className="text-red-600"
                  onClick={() => setDocumentPendingRemoval(item)}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Remove
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <>
      <div className="space-y-6">
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold">Project Documents</h3>
              <p className="text-sm text-muted-foreground">
                Documents attached directly to this project.
              </p>
            </div>
            {canEdit ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onUploadDialogOpenChange(true)}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Document
              </Button>
            ) : null}
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-10">
              <Spinner className="h-6 w-6" />
            </div>
          ) : explicitDocuments.length ? (
            <div className="space-y-3">
              {explicitDocuments.map((item) => renderDocumentRow(item, true))}
            </div>
          ) : (
            <div className="rounded-lg border bg-surface px-4 py-10 text-center text-sm text-muted-foreground">
              No project documents yet.
            </div>
          )}
        </section>

        <section className="space-y-3">
          <div>
            <h3 className="font-semibold">From Pins</h3>
            <p className="text-sm text-muted-foreground">
              Documents inherited from pins linked to this project.
            </p>
          </div>

          {isLoading ? null : inheritedDocuments.length ? (
            <div className="space-y-3">
              {inheritedDocuments.map((item) => renderDocumentRow(item, false))}
            </div>
          ) : (
            <div className="rounded-lg border bg-surface px-4 py-10 text-center text-sm text-muted-foreground">
              No inherited pin documents yet.
            </div>
          )}
        </section>
      </div>

      <Dialog open={uploadDialogOpen} onOpenChange={onUploadDialogOpenChange}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add Project Documents</DialogTitle>
            <DialogDescription>
              Upload files and attach them directly to this project.
            </DialogDescription>
          </DialogHeader>
          <AttachmentsSection
            media={[]}
            onUploadComplete={async (newMedia) => {
              const ids = newMedia
                .map((item) => item.id)
                .filter(Boolean) as string[];
              if (ids.length > 0) {
                await updateProjectMedia.mutateAsync({
                  operation: "add",
                  mediaIds: ids,
                });
              }
              onUploadDialogOpenChange(false);
            }}
            showDragDrop
            skipConfirmation
            noContainer
          />
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!documentPendingRemoval}
        onOpenChange={(open) => {
          if (!open) {
            setDocumentPendingRemoval(null);
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Remove Document</DialogTitle>
            <DialogDescription>
              Remove{" "}
              <span className="font-medium text-foreground">
                {documentPendingRemoval?.fileName || "this document"}
              </span>{" "}
              from this project? The file itself will stay available anywhere
              else it is already attached.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDocumentPendingRemoval(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={
                !documentPendingRemoval?.id || updateProjectMedia.isPending
              }
              onClick={async () => {
                if (!documentPendingRemoval?.id) return;
                await updateProjectMedia.mutateAsync({
                  operation: "remove",
                  mediaIds: [documentPendingRemoval.id],
                });
                setDocumentPendingRemoval(null);
              }}
            >
              {updateProjectMedia.isPending ? "Removing..." : "Remove"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <MediaViewer
        open={viewerIndex !== null}
        onOpenChange={(open) => {
          if (!open) {
            setViewerIndex(null);
          }
        }}
        mediaItems={imageMedia as Media[]}
        selectedIndex={viewerIndex}
        onIndexChange={setViewerIndex}
      />
    </>
  );
}

interface PinsTabProps {
  project: Project;
  canEdit: boolean;
  onCreateCategory: () => void;
  onEditCategory: (category: ProjectCategory) => void;
}

function ProjectPinsTab({
  project,
  canEdit,
  onCreateCategory,
  onEditCategory,
}: PinsTabProps) {
  const projectId = project.id;
  const { data, isLoading } = useProjectGroupedPins(projectId);
  const deleteCategory = useDeleteProjectCategory(projectId);
  const removePins = useRemovePinsFromProject(projectId);
  const updateCategory = useUpdateProjectCategory(projectId);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryPendingDelete, setCategoryPendingDelete] =
    useState<ProjectCategory | null>(null);
  const [pinPendingRemoval, setPinPendingRemoval] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [addPinsToCategoryTarget, setAddPinsToCategoryTarget] =
    useState<ProjectCategory | null>(null);
  const { data: searchResults, isLoading: isSearching } = useProjectPinsSearch(
    projectId,
    searchQuery,
    0,
    100,
  );

  const movePinToCategory = async (
    pinId: string,
    fromCategoryId: string,
    toCategoryId: string,
  ) => {
    if (fromCategoryId === toCategoryId) return;
    const allCategories = data?.data ?? [];

    if (fromCategoryId !== "uncategorized") {
      const fromCat = allCategories.find((c) => c.id === fromCategoryId);
      if (fromCat) {
        await updateCategory.mutateAsync({
          categoryId: fromCategoryId,
          data: {
            name: fromCat.name,
            color: fromCat.color,
            pinIds: (fromCat.pins ?? [])
              .filter((p) => p.id !== pinId)
              .map((p) => p.id),
          },
        });
      }
    }

    if (toCategoryId !== "uncategorized") {
      const toCat = allCategories.find((c) => c.id === toCategoryId);
      if (toCat) {
        const next = Array.from(
          new Set([...(toCat.pins ?? []).map((p) => p.id), pinId]),
        );
        await updateCategory.mutateAsync({
          categoryId: toCategoryId,
          data: { name: toCat.name, color: toCat.color, pinIds: next },
        });
      }
    }
  };

  return (
    <>
      <div className="space-y-4">
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search pins in this project..."
          className="max-w-md"
        />

        {searchQuery.trim() ? (
          <div className="space-y-3">
            {isSearching ? (
              <div className="flex items-center justify-center py-12">
                <Spinner className="h-6 w-6" />
              </div>
            ) : searchResults?.data.length ? (
              searchResults.data.map((pin) => (
                <div
                  key={pin.id}
                  className="rounded-lg border bg-surface px-4 py-3 flex items-center gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-sm">{pin.title}</div>
                    <div className="text-xs text-muted-foreground mt-1 flex items-center gap-2">
                      <span>{pin.location?.name || "No location"}</span>
                      {pin.projectCategoriesIds?.length ? (
                        <span>
                          {pin.projectCategoriesIds.length} categories
                        </span>
                      ) : (
                        <span>Uncategorized</span>
                      )}
                    </div>
                  </div>
                  {canEdit ? (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="shrink-0"
                        >
                          <MoreVertical className="h-4 w-4" />
                          <span className="sr-only">Pin actions</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-44">
                        <DropdownMenuItem
                          className="text-red-600"
                          onClick={() =>
                            setPinPendingRemoval({
                              id: pin.id,
                              title: pin.title || "this pin",
                            })
                          }
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Remove
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ) : null}
                </div>
              ))
            ) : (
              <div className="rounded-lg border bg-surface px-4 py-10 text-center text-sm text-muted-foreground">
                No matching project pins found.
              </div>
            )}
          </div>
        ) : isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Spinner className="h-6 w-6" />
          </div>
        ) : data?.data.length === 0 && canEdit ? (
          <div className="rounded-lg border border-dashed bg-surface px-6 py-12 text-center">
            <FolderKanban className="mx-auto h-8 w-8 text-muted-foreground" />
            <h3 className="mt-3 font-medium">No categories yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Organize your project pins into meaningful groups.
            </p>
            <Button
              size="sm"
              variant="outline"
              className="mt-4"
              onClick={onCreateCategory}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Category
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {data?.data.map((category) => (
              <section
                key={category.id}
                className="rounded-lg border bg-surface"
              >
                <div className="flex items-center justify-between gap-4 border-b px-4 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="h-3 w-3 rounded-full shrink-0"
                      style={{ backgroundColor: category.color }}
                    />
                    <div className="min-w-0">
                      <div className="font-medium truncate">
                        {category.name}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {category.pins?.length ?? 0} pins
                      </div>
                    </div>
                  </div>

                  {canEdit ? (
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setAddPinsToCategoryTarget(category)}
                      >
                        <Plus className="h-4 w-4" />
                        <span className="sr-only">Add pins to category</span>
                      </Button>
                      {category.id !== "uncategorized" ? (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button type="button" variant="ghost" size="icon">
                              <MoreVertical className="h-4 w-4" />
                              <span className="sr-only">Category actions</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-40">
                            <DropdownMenuItem
                              onClick={() => onEditCategory(category)}
                            >
                              <Edit3 className="h-4 w-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-red-600"
                              onClick={() => setCategoryPendingDelete(category)}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      ) : null}
                    </div>
                  ) : null}
                </div>

                <div className="divide-y">
                  {category.pins?.length ? (
                    category.pins.map((pin) => (
                      <div
                        key={pin.id}
                        className="flex items-start gap-3 px-3 py-2"
                      >
                        <div className="min-w-0 flex-1">
                          <PinCard pin={pin} compact showLocation />
                        </div>
                        {canEdit ? (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="mt-2 shrink-0"
                              >
                                <MoreVertical className="h-4 w-4" />
                                <span className="sr-only">Pin actions</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-52">
                              {(() => {
                                const moveTargets = (data?.data ?? []).filter(
                                  (c) =>
                                    c.id !== category.id &&
                                    c.id !== "uncategorized",
                                );
                                const canMoveToOther =
                                  category.id !== "uncategorized";
                                const hasMoveOptions =
                                  moveTargets.length > 0 || canMoveToOther;
                                if (!hasMoveOptions) return null;
                                return (
                                  <>
                                    <DropdownMenuSub>
                                      <DropdownMenuSubTrigger>
                                        <FolderInput className="h-4 w-4 mr-2" />
                                        Move to category
                                      </DropdownMenuSubTrigger>
                                      <DropdownMenuPortal>
                                        <DropdownMenuSubContent className="w-52">
                                          {moveTargets.map((target) => (
                                            <DropdownMenuItem
                                              key={target.id}
                                              onClick={() =>
                                                movePinToCategory(
                                                  pin.id,
                                                  category.id,
                                                  target.id,
                                                )
                                              }
                                            >
                                              <span
                                                className="h-2.5 w-2.5 rounded-full mr-2 shrink-0"
                                                style={{
                                                  backgroundColor: target.color,
                                                }}
                                              />
                                              <span className="truncate">
                                                {target.name}
                                              </span>
                                            </DropdownMenuItem>
                                          ))}
                                          {canMoveToOther ? (
                                            <>
                                              {moveTargets.length > 0 && (
                                                <DropdownMenuSeparator />
                                              )}
                                              <DropdownMenuItem
                                                onClick={() =>
                                                  movePinToCategory(
                                                    pin.id,
                                                    category.id,
                                                    "uncategorized",
                                                  )
                                                }
                                              >
                                                Uncategorized
                                              </DropdownMenuItem>
                                            </>
                                          ) : null}
                                        </DropdownMenuSubContent>
                                      </DropdownMenuPortal>
                                    </DropdownMenuSub>
                                    <DropdownMenuSeparator />
                                  </>
                                );
                              })()}
                              <DropdownMenuItem
                                className="text-red-600"
                                onClick={() =>
                                  setPinPendingRemoval({
                                    id: pin.id,
                                    title: pin.title || "this pin",
                                  })
                                }
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Remove from project
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        ) : null}
                      </div>
                    ))
                  ) : (
                    <div className="px-4 py-8 text-sm text-muted-foreground text-center">
                      No pins in this category.
                    </div>
                  )}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      <AddExistingPinsDialog
        open={!!addPinsToCategoryTarget}
        onOpenChange={(open) => {
          if (!open) setAddPinsToCategoryTarget(null);
        }}
        projectId={projectId}
        category={addPinsToCategoryTarget}
      />

      <Dialog
        open={!!categoryPendingDelete}
        onOpenChange={(open) => {
          if (!open) {
            setCategoryPendingDelete(null);
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Category</DialogTitle>
            <DialogDescription>
              Delete{" "}
              <span className="font-medium text-foreground">
                {categoryPendingDelete?.name || "this category"}
              </span>
              ? Pins will stay in the project and simply be removed from this
              category.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setCategoryPendingDelete(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={!categoryPendingDelete?.id || deleteCategory.isPending}
              onClick={async () => {
                if (!categoryPendingDelete?.id) return;
                await deleteCategory.mutateAsync(categoryPendingDelete.id);
                setCategoryPendingDelete(null);
              }}
            >
              {deleteCategory.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!pinPendingRemoval}
        onOpenChange={(open) => {
          if (!open) {
            setPinPendingRemoval(null);
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Remove Pin</DialogTitle>
            <DialogDescription>
              Remove{" "}
              <span className="font-medium text-foreground">
                {pinPendingRemoval?.title || "this pin"}
              </span>{" "}
              from this project?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPinPendingRemoval(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={!pinPendingRemoval?.id || removePins.isPending}
              onClick={async () => {
                if (!pinPendingRemoval?.id) return;
                await removePins.mutateAsync([pinPendingRemoval.id]);
                setPinPendingRemoval(null);
              }}
            >
              {removePins.isPending ? "Removing..." : "Remove"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function ProjectDetailView({ projectId }: { projectId: string }) {
  const router = useRouter();
  const { data: project, isLoading, error } = useProjectDetails(projectId);
  const { data: followers = [] } = useProjectFollowers(projectId);
  const updateProject = useUpdateProject();
  const updateFollowers = useUpdateProjectFollowers(projectId);
  const deleteProject = useDeleteProject();
  const canWritePins = useHasPermission("pins.write");
  const currentUserId = useAuthStore((state) => state.user?.id);

  const [activeTab, setActiveTab] = useState<DetailTab>("pins");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [followersDialogOpen, setFollowersDialogOpen] = useState(false);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [addExistingPinsOpen, setAddExistingPinsOpen] = useState(false);
  const [documentUploadDialogOpen, setDocumentUploadDialogOpen] =
    useState(false);
  const [editingCategory, setEditingCategory] =
    useState<ProjectCategory | null>(null);

  const isActive = project?.status === "ACTIVE";
  const { progress } = getProgress(project);
  const handleAddDocument = () => {
    setActiveTab("documents");
    setDocumentUploadDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="rounded-lg border bg-surface px-6 py-10 text-center text-sm text-muted-foreground">
        {error instanceof Error ? error.message : "Project not found"}
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        <div className="rounded-xl border bg-surface p-5 space-y-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-3 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <ProjectStatusBadge status={project.status} />
                <Badge variant="outline" className="gap-1">
                  <Calendar className="h-3 w-3" />
                  {project.targetDate
                    ? `Due ${formatDate(project.targetDate)}`
                    : "No due date"}
                </Badge>
              </div>

              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-heading">
                  {project.title}
                </h1>
                {project.description ? (
                  <p className="text-sm text-muted-foreground mt-2 max-w-3xl">
                    {project.description}
                  </p>
                ) : null}
              </div>

              <div className="max-w-md space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">Progress</span>
                  <span className="text-muted-foreground">{progress}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-green-500 transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start">
              {isActive ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <HeaderButton color="blue">
                      <Plus className="h-3.5 w-3.5" />
                      Add
                      <ChevronDown className="h-3.5 w-3.5" />
                    </HeaderButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    {canWritePins ? (
                      <>
                        <DropdownMenuItem asChild>
                          <Link
                            href={`/pins/new?from=project&projectId=${project.id}`}
                            className="cursor-pointer"
                          >
                            <Plus className="h-4 w-4 text-blue-500" />
                            New Pin
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => setAddExistingPinsOpen(true)}
                          className="cursor-pointer"
                        >
                          <FolderInput className="h-4 w-4 text-blue-500" />
                          Existing Pin
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                      </>
                    ) : null}
                    <DropdownMenuItem
                      onClick={handleAddDocument}
                      className="cursor-pointer"
                    >
                      <Paperclip className="h-4 w-4 text-green-500" />
                      Document
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        setEditingCategory(null);
                        setCategoryDialogOpen(true);
                      }}
                      className="cursor-pointer"
                    >
                      <FolderKanban className="h-4 w-4 text-orange-500" />
                      Category
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : null}

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <HeaderButton iconOnly>
                    <MoreVertical className="h-4 w-4" />
                  </HeaderButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <DropdownMenuItem
                    onClick={() => router.push(`/projects/${project.id}/edit`)}
                  >
                    <Edit3 className="h-4 w-4 mr-2" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => router.push(`/projects/${project.id}/logs`)}
                  >
                    <History className="h-4 w-4 mr-2" />
                    View Logs
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() =>
                      updateProject.mutateAsync({
                        id: project.id,
                        data: {
                          status: isActive ? "COMPLETED" : "ACTIVE",
                        },
                      })
                    }
                  >
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    {isActive ? "Complete" : "Reopen"}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setDeleteDialogOpen(true)}
                    className="text-red-600"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="flex gap-1 border-b">
            {[
              { id: "pins", label: "Pins" },
              { id: "documents", label: "Documents" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as DetailTab)}
                className={cn(
                  "px-4 py-3 text-sm font-medium border-b-2 transition-colors",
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

        {activeTab === "pins" ? (
          <ProjectPinsTab
            project={project}
            canEdit={isActive}
            onCreateCategory={() => {
              setEditingCategory(null);
              setCategoryDialogOpen(true);
            }}
            onEditCategory={(category) => {
              setEditingCategory(category);
              setCategoryDialogOpen(true);
            }}
          />
        ) : null}

        {activeTab === "documents" ? (
          <ProjectDocumentsTab
            projectId={project.id}
            canEdit={isActive}
            uploadDialogOpen={documentUploadDialogOpen}
            onUploadDialogOpenChange={setDocumentUploadDialogOpen}
          />
        ) : null}

        <div className="rounded-xl border bg-surface p-5">
          <ProjectFollowersSection
            followers={followers}
            onEditClick={() => setFollowersDialogOpen(true)}
          />
        </div>
      </div>

      <FollowersDialog
        open={followersDialogOpen}
        onOpenChange={setFollowersDialogOpen}
        value={followers}
        disabledIds={
          [currentUserId, project.createdBy?.id].filter(Boolean) as string[]
        }
        onSave={async (next) => {
          if (next.length === 0) {
            toast.error(
              "A project must have at least one follower. Add someone else before removing the last follower.",
            );
            return;
          }
          await updateFollowers.mutateAsync(next.map((u) => u.id));
          setFollowersDialogOpen(false);
        }}
      />

      <AddExistingPinsDialog
        open={addExistingPinsOpen}
        onOpenChange={setAddExistingPinsOpen}
        projectId={project.id}
      />

      {categoryDialogOpen ? (
        <ProjectCategoryDialog
          open={categoryDialogOpen}
          onOpenChange={setCategoryDialogOpen}
          projectId={project.id}
          category={editingCategory}
        />
      ) : null}

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Project</DialogTitle>
            <DialogDescription>
              This will remove the project and its organization. Pins themselves
              will remain.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={async () => {
                await deleteProject.mutateAsync(project.id);
                router.push("/projects");
              }}
              disabled={deleteProject.isPending}
            >
              {deleteProject.isPending ? (
                <Spinner className="h-4 w-4" />
              ) : (
                "Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
