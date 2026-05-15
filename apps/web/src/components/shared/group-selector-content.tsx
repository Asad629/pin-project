"use client";

import {
  useCreatePinGroup,
  usePinGroups,
} from "@/components/pins/hooks/use-pin-groups";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useAlert } from "@/hooks/use-alert";
import type { PinGroup } from "@pin/contracts/entities";
import { Layers, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";

interface GroupSelectorContentProps {
  currentGroupId?: string | null;
  onSelect: (group: PinGroup | null) => void;
}

export function GroupSelectorContent({
  currentGroupId,
  onSelect,
}: GroupSelectorContentProps) {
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

  const handleSelect = (group: PinGroup) => {
    onSelect(group);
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

      await refetch();
      onSelect(newGroup);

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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="h-6 w-6" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Remove from group */}
      {currentGroupId && (
        <Button
          type="button"
          variant="outline"
          onClick={() => onSelect(null)}
          className="w-full justify-center text-red-600 hover:text-red-700 hover:bg-red-500/10 border-red-500/30"
        >
          Remove from Group
        </Button>
      )}

      {/* Search */}
      <div className="flex items-center border rounded-md px-3">
        <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
        <Input
          placeholder="Search groups..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="h-10 border-0 focus-visible:ring-0"
        />
      </div>

      {/* Create New Group */}
      {!searchTerm && !showCreateForm && (
        <Button
          type="button"
          variant="outline"
          onClick={() => setShowCreateForm(true)}
          className="w-full justify-center bg-blue-500/10 border-blue-500/30 text-blue-700 dark:text-blue-300 hover:bg-blue-500/20 hover:border-blue-500/30"
        >
          <Plus className="h-4 w-4 mr-2" />
          Create New Group
        </Button>
      )}

      {showCreateForm && (
        <div className="p-4 border rounded-lg bg-surface space-y-3">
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
              className={`w-full flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors text-left ${
                group.id === currentGroupId
                  ? "border-blue-400 bg-blue-500/10"
                  : ""
              }`}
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
  );
}
