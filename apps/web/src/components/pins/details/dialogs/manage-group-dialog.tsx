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
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import type { Pin, PinGroup } from "@pin/contracts/entities";
import { Layers, Plus } from "lucide-react";
import { useState } from "react";

interface ManageGroupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pin: Pin | null | undefined;
  groups: PinGroup[];
  selectedGroupId: string | null;
  onSelectGroup: (groupId: string | null) => void;
  onSaveGroup: () => void;
  onCreateGroup: (title: string, description: string) => Promise<void>;
  isUpdating: boolean;
  isCreating: boolean;
}

export function ManageGroupDialog({
  open,
  onOpenChange,
  pin,
  groups,
  selectedGroupId,
  onSelectGroup,
  onSaveGroup,
  onCreateGroup,
  isUpdating,
  isCreating,
}: ManageGroupDialogProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newGroupTitle, setNewGroupTitle] = useState("");
  const [newGroupDescription, setNewGroupDescription] = useState("");

  const handleCreateGroup = async () => {
    await onCreateGroup(newGroupTitle, newGroupDescription);
    setShowCreateForm(false);
    setNewGroupTitle("");
    setNewGroupDescription("");
  };

  const handleCancelCreate = () => {
    setShowCreateForm(false);
    setNewGroupTitle("");
    setNewGroupDescription("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 max-h-[85vh] flex flex-col">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle>Manage Group</DialogTitle>
          <DialogDescription>
            Add this pin to a group or remove it from its current group.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-4 min-h-100">
          {!showCreateForm && (
            <div className="mb-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowCreateForm(true)}
                className="w-full justify-center bg-blue-500/10 border-blue-500/30 text-blue-700 dark:text-blue-300 hover:bg-blue-500/20 hover:border-blue-500/30"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create New Group
              </Button>
            </div>
          )}

          {showCreateForm && (
            <div className="mb-4 p-4 border rounded-lg bg-surface space-y-3">
              <div className="space-y-2">
                <Label htmlFor="new-group-title">
                  Group Title <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="new-group-title"
                  placeholder="Enter group title"
                  value={newGroupTitle}
                  onChange={(e) => setNewGroupTitle(e.target.value)}
                  maxLength={100}
                  autoFocus
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-group-description">Description</Label>
                <Textarea
                  id="new-group-description"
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
                  disabled={isCreating || !newGroupTitle.trim()}
                  className="flex-1"
                >
                  {isCreating ? (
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

          {pin?.pinGroup && (
            <div className="mb-4 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
              <p className="text-xs text-blue-600 font-medium mb-1">
                CURRENT GROUP
              </p>
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-900 dark:text-blue-200">
                  {pin.pinGroup.title}
                </span>
              </div>
            </div>
          )}

          {pin?.pinGroup && (
            <div className="mb-4">
              <button
                type="button"
                onClick={() => onSelectGroup(null)}
                className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                  selectedGroupId === null
                    ? "border-blue-500 bg-blue-500/10"
                    : "border-border hover:border-border"
                }`}
              >
                <p className="text-sm font-medium text-foreground">
                  Remove from Group
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  This pin will not be in any group
                </p>
              </button>
            </div>
          )}

          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              SELECT GROUP
            </p>
            {groups.map((group) => {
              const isSelected = selectedGroupId === group.id;
              const isCurrent = pin?.pinGroup?.id === group.id;

              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => onSelectGroup(group.id)}
                  disabled={isCurrent}
                  className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                    isSelected
                      ? "border-blue-500 bg-blue-500/10"
                      : isCurrent
                        ? "border-border bg-muted/50 opacity-60 cursor-not-allowed"
                        : "border-border hover:border-border"
                  }`}
                >
                  <div className="flex items-center gap-3">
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
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {group.description}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <DialogFooter className="px-6 pb-6">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={onSaveGroup}
            disabled={
              isUpdating || selectedGroupId === (pin?.pinGroup?.id || null)
            }
          >
            {isUpdating && <Spinner className="h-4 w-4 mr-2" />}
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
