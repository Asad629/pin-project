"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value";
import { formatDate } from "@/lib/utils";
import { Search, X } from "lucide-react";
import { useState } from "react";
import { useProjectsList, useSearchProjects } from "./hooks";

interface ProjectSelectorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialProjectId?: string | null;
  onConfirm: (projectId: string | null) => void | Promise<void>;
  isSubmitting?: boolean;
  title?: string;
  description?: string;
  confirmLabel?: string;
  allowNone?: boolean;
}

export function ProjectSelectorDialog({
  open,
  onOpenChange,
  initialProjectId = null,
  onConfirm,
  isSubmitting = false,
  title = "Select Project",
  description = "Choose a project for this pin.",
  confirmLabel = "Save",
  allowNone = true,
}: ProjectSelectorDialogProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    initialProjectId,
  );
  const debouncedSearch = useDebouncedValue(searchTerm);
  const isSearching = debouncedSearch.trim().length > 0;

  const listQuery = useProjectsList("ACTIVE", 0, 25);
  const searchQuery = useSearchProjects(
    debouncedSearch,
    { status: "ACTIVE" },
    0,
    25,
  );

  const filteredProjects = isSearching
    ? (searchQuery.data?.data ?? [])
    : (listQuery.data?.data ?? []);
  const isLoading = isSearching ? searchQuery.isLoading : listQuery.isLoading;

  const handleConfirm = async () => {
    await onConfirm(selectedProjectId);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 max-h-[85vh] flex flex-col">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="px-6 py-3 space-y-2">
          <div className="flex items-center border rounded-md px-3">
            <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
            <Input
              placeholder="Search projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border-0 focus-visible:ring-0 px-0"
            />
            {searchTerm ? (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="ml-2 p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 pb-2">
          {allowNone ? (
            <button
              type="button"
              onClick={() => setSelectedProjectId(null)}
              className={`mb-3 w-full rounded-lg border px-4 py-3 text-left transition-colors ${
                selectedProjectId === null
                  ? "border-blue-500 bg-blue-500/10"
                  : "hover:bg-muted/50"
              }`}
            >
              <div className="font-medium">No project</div>
              <div className="text-xs text-muted-foreground mt-1">
                Leave this pin outside of a project.
              </div>
            </button>
          ) : null}

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Spinner className="h-6 w-6" />
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              No projects found
            </div>
          ) : (
            <div className="space-y-2">
              {filteredProjects.map((project) => {
                const isSelected = selectedProjectId === project.id;

                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => setSelectedProjectId(project.id)}
                    className={`w-full rounded-lg border px-4 py-3 text-left transition-colors ${
                      isSelected
                        ? "border-blue-500 bg-blue-500/10"
                        : "hover:bg-muted/50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="font-medium truncate">
                          {project.title}
                        </div>
                        {project.description ? (
                          <div className="text-xs text-muted-foreground mt-1 truncate">
                            {project.description}
                          </div>
                        ) : null}
                      </div>
                      <div className="text-right text-xs text-muted-foreground shrink-0">
                        <div>
                          {project.totalCompletePins ?? 0}/
                          {project.totalPins ?? 0} pins
                        </div>
                        <div>
                          {project.targetDate
                            ? `Due ${formatDate(project.targetDate)}`
                            : "No due date"}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <DialogFooter className="px-6 py-4 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button type="button" onClick={handleConfirm} disabled={isSubmitting}>
            {isSubmitting ? <Spinner className="h-4 w-4" /> : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
