"use client";

import {
  useCreatePinGroup,
  usePinGroups,
} from "@/components/pins/hooks/use-pin-groups";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useAlert } from "@/hooks/use-alert";
import type { PinGroup } from "@pin/contracts/entities";
import { ChevronRight, Layers, Plus, Search, X } from "lucide-react";
import { useMemo, useState } from "react";

interface GroupSelectorProps {
  value: PinGroup | null;
  onChange: (group: PinGroup | null) => void;
}

export function GroupSelector({ value, onChange }: GroupSelectorProps) {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newGroupTitle, setNewGroupTitle] = useState("");
  const [newGroupDescription, setNewGroupDescription] = useState("");

  const { data: allGroups = [], isLoading, refetch } = usePinGroups();
  const createGroupMutation = useCreatePinGroup();
  const { showAlert } = useAlert();

  const filteredGroups = useMemo(() => {
    return allGroups.filter((group) =>
      group.title.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [allGroups, searchTerm]);

  const handleOpenDialog = () => {
    setOpen(true);
    refetch(); // Refetch to get latest counts
  };

  const handleSelect = (group: PinGroup) => {
    onChange(group);
    setOpen(false);
    setSearchTerm("");
  };

  const clearSelection = () => {
    onChange(null);
  };

  const handleCreateGroup = async () => {
    const title = newGroupTitle.trim();
    if (!title) {
      showAlert("Group title is required", "destructive");
      return;
    }

    try {
      const newGroup = await createGroupMutation.mutateAsync({
        title,
        description: newGroupDescription.trim() || undefined,
      });

      // Refetch groups to include the new one
      await refetch();

      // Auto-select the newly created group
      onChange(newGroup);

      // Close form and clear inputs
      setShowCreateForm(false);
      setNewGroupTitle("");
      setNewGroupDescription("");

      showAlert("Group created successfully", "default");
    } catch (error) {
      showAlert(
        error instanceof Error ? error.message : "Failed to create group",
        "destructive",
      );
    }
  };

  const handleCancelCreate = () => {
    setShowCreateForm(false);
    setNewGroupTitle("");
    setNewGroupDescription("");
  };

  return (
    <div className="space-y-2">
      <Label>Pin Group</Label>

      {!value ? (
        <button
          type="button"
          onClick={handleOpenDialog}
          className="w-full flex items-center justify-between p-3 border border-input rounded-md dark:bg-input/30 hover:bg-muted/50 transition-colors"
          disabled={isLoading}
        >
          <div className="flex items-center gap-3">
            <Layers className="h-4 w-4 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Select group</p>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>
      ) : (
        <div className="relative group">
          <div className="flex items-center gap-3 p-3 border rounded-md bg-surface">
            <div className="relative h-10 w-10 rounded-md bg-blue-500/15 flex items-center justify-center shrink-0 border border-blue-500/30">
              <Layers className="h-5 w-5 text-blue-600" />
              {value.pinCount !== undefined && (
                <div className="absolute -top-1 -right-1 bg-blue-600 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 shadow-sm border border-white">
                  {value.pinCount}
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">{value.title}</p>
              {value.description && (
                <p className="text-xs text-muted-foreground line-clamp-1">
                  {value.description}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={clearSelection}
            className="absolute top-2 right-2 h-8 w-8 p-0 rounded-md bg-surface/80 backdrop-blur-sm hover:bg-red-500/10 hover:border-red-500/30 border border-transparent transition-colors flex items-center justify-center"
          >
            <X className="h-4 w-4 text-muted-foreground group-hover:text-red-600 transition-colors" />
          </button>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl p-0 max-h-[85vh] flex flex-col">
          <DialogHeader className="px-6 pt-6 pb-0">
            <DialogTitle>Select Pin Group</DialogTitle>
          </DialogHeader>

          <div className="px-6 py-3 shrink-0">
            <div className="flex items-center border rounded-md px-3">
              <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
              <Input
                placeholder="Search groups..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-10 border-0 focus-visible:ring-0"
              />
            </div>
          </div>

          <div className="overflow-y-auto overflow-x-hidden px-6 pb-6 min-h-0 h-100">
            {/* Create New Group Button */}
            {!searchTerm && !showCreateForm && (
              <div className="mb-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCreateForm(true)}
                  className="w-full justify-center bg-blue-500/10 border-blue-500/30 text-blue-700 dark:text-blue-300 hover:bg-blue-500/15 hover:border-blue-500/30"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create New Group
                </Button>
              </div>
            )}

            {/* Create Group Form */}
            {showCreateForm && (
              <div className="mb-4 p-4 border rounded-lg bg-surface space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="group-title">
                    Group Title <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="group-title"
                    placeholder="Enter group title"
                    value={newGroupTitle}
                    onChange={(e) => setNewGroupTitle(e.target.value)}
                    maxLength={100}
                    autoFocus
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="group-description">Description</Label>
                  <Textarea
                    id="group-description"
                    placeholder="Enter description (optional)"
                    value={newGroupDescription}
                    onChange={(e) => setNewGroupDescription(e.target.value)}
                    maxLength={500}
                    rows={3}
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCancelCreate}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    onClick={handleCreateGroup}
                    disabled={createGroupMutation.isPending}
                    className="flex-1"
                  >
                    {createGroupMutation.isPending ? (
                      <span className="inline-flex items-center gap-2">
                        <Spinner className="h-4 w-4" />
                        <span>Creating</span>
                      </span>
                    ) : (
                      "Create"
                    )}
                  </Button>
                </div>
              </div>
            )}

            {/* Group List */}
            {filteredGroups.length === 0 && !showCreateForm ? (
              <div className="flex items-center justify-center py-8 text-muted-foreground">
                <p className="text-sm">No groups found</p>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredGroups.map((group) => (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => handleSelect(group)}
                    className="w-full flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors text-left"
                  >
                    <div className="relative h-10 w-10 rounded-md bg-blue-500/15 flex items-center justify-center shrink-0 border border-blue-500/30">
                      <Layers className="h-5 w-5 text-blue-600" />
                      {group.pinCount !== undefined && (
                        <div className="absolute -top-1 -right-1 bg-blue-600 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 shadow-sm border border-white">
                          {group.pinCount}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{group.title}</p>
                      {group.description && (
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {group.description}
                        </p>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
