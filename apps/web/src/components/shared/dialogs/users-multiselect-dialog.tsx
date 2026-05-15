"use client";

import { UserAvatar } from "@/components/shared/avatars/user-avatar";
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
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useUsers } from "@/components/users/hooks/use-users";
import { getFullName } from "@/lib/utils";
import type { User } from "@pin/contracts/entities";
import { Search, Users, X } from "lucide-react";
import { useMemo, useState } from "react";

interface UsersMultiselectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialUserIds?: string[];
  disabledUserIds?: string[];
  onConfirm: (userIds: string[]) => void | Promise<void>;
  isSubmitting?: boolean;
  title?: string;
  description?: string;
  confirmLabel?: string;
}

export function UsersMultiselectDialog(props: UsersMultiselectDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      {props.open && <UsersMultiselectDialogContent {...props} />}
    </Dialog>
  );
}

function UsersMultiselectDialogContent({
  onOpenChange,
  initialUserIds = [],
  disabledUserIds = [],
  onConfirm,
  isSubmitting = false,
  title = "Select Users",
  description = "Choose one or more users.",
  confirmLabel = "Save",
}: UsersMultiselectDialogProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(initialUserIds),
  );
  const disabledSet = useMemo(
    () => new Set(disabledUserIds),
    [disabledUserIds],
  );

  const { data: users = [], isLoading } = useUsers();

  const filteredUsers = useMemo(() => {
    if (!searchTerm.trim()) return users;
    const query = searchTerm.toLowerCase();
    return users.filter((user) => {
      const name = getFullName(user).toLowerCase();
      return name.includes(query) || user.email.toLowerCase().includes(query);
    });
  }, [users, searchTerm]);

  const selectedUsers: User[] = useMemo(() => {
    return users
      .filter((u) => selected.has(u.id))
      .sort((a, b) => getFullName(a).localeCompare(getFullName(b)));
  }, [users, selected]);

  const toggle = (id: string) => {
    if (disabledSet.has(id)) return;
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const removeSelected = (id: string) => {
    if (disabledSet.has(id)) return;
    setSelected((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const clearAll = () => setSelected(new Set());
  const clearSearch = () => setSearchTerm("");

  const handleConfirm = async () => {
    await onConfirm(Array.from(selected));
  };

  return (
    <DialogContent className="max-w-2xl p-0 max-h-[85vh] flex flex-col">
      <DialogHeader className="px-6 pt-6 pb-0">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>

      <div className="px-6 py-3 shrink-0 space-y-2">
        <div className="flex items-center border rounded-md px-3">
          <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
          <Input
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border-0 focus-visible:ring-0 px-0"
            autoFocus
          />
          {searchTerm && (
            <button
              type="button"
              onClick={clearSearch}
              className="ml-2 p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            {selected.size} selected{" "}
            {filteredUsers.length > 0 && `· ${filteredUsers.length} shown`}
          </span>
          {selected.size > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="text-blue-600 hover:underline"
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-2">
        {selectedUsers.length > 0 && (
          <div className="mb-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground px-3 py-1.5">
              Selected ({selectedUsers.length})
            </div>
            <div className="space-y-1">
              {selectedUsers.map((user) => (
                <div
                  key={`selected-${user.id}`}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-md bg-blue-500/10"
                >
                  <Checkbox
                    checked
                    disabled={disabledSet.has(user.id)}
                    onCheckedChange={() => removeSelected(user.id)}
                  />
                  <UserAvatar user={user} size={32} />
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-medium text-foreground block truncate">
                      {getFullName(user)}
                    </span>
                    <span className="text-xs text-muted-foreground block truncate">
                      {user.email}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeSelected(user.id)}
                    disabled={disabledSet.has(user.id)}
                    className="p-1 rounded hover:bg-blue-500/20 text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={`Remove ${getFullName(user)}`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="border-t mt-3" />
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Spinner className="h-6 w-6" />
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Users className="h-12 w-12 text-muted-foreground/70 mb-3" />
            <p className="text-sm text-muted-foreground">
              {searchTerm ? "No users found" : "No users available"}
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {selectedUsers.length > 0 && (
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground px-3 py-1.5">
                {searchTerm ? "Search Results" : "All Users"}
              </div>
            )}
            {filteredUsers.map((user) => {
              const isChecked = selected.has(user.id);
              const isDisabled = disabledSet.has(user.id);
              return (
                <label
                  key={user.id}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-md cursor-pointer transition-colors ${
                    isChecked ? "bg-blue-500/10" : "hover:bg-muted/50"
                  } ${isDisabled ? "opacity-60 cursor-not-allowed" : ""}`}
                >
                  <Checkbox
                    checked={isChecked}
                    disabled={isDisabled}
                    onCheckedChange={() => toggle(user.id)}
                  />
                  <UserAvatar user={user} size={32} />
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-medium text-foreground block truncate">
                      {getFullName(user)}
                    </span>
                    <span className="text-xs text-muted-foreground block truncate">
                      {user.email}
                    </span>
                  </div>
                  {user.role?.name && (
                    <span className="text-xs text-muted-foreground shrink-0">
                      {user.role.name}
                    </span>
                  )}
                </label>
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
  );
}
