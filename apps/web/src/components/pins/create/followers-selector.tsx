"use client";

import { FollowersDialog } from "@/components/shared/dialogs/followers-dialog";
import { Label } from "@/components/ui/label";
import { useUsers } from "@/components/users/hooks/use-users";
import type { User } from "@pin/contracts/entities";
import { ChevronRight, Users } from "lucide-react";
import { useState } from "react";

interface FollowersSelectorProps {
  value: User[];
  onChange: (followers: User[]) => void;
  disabledIds?: string[];
}

export function FollowersSelector({
  value,
  onChange,
  disabledIds = [],
}: FollowersSelectorProps) {
  const [open, setOpen] = useState(false);
  const { isLoading } = useUsers();

  const handleSave = (followers: User[]) => {
    onChange(followers);
    setOpen(false);
  };

  return (
    <div className="space-y-3">
      <Label>Followers</Label>

      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full flex items-center justify-between p-3 border border-input rounded-md dark:bg-input/30 hover:bg-muted/50 transition-colors"
        disabled={isLoading}
      >
        <div className="flex items-center gap-3">
          <Users className="h-4 w-4 text-muted-foreground" />
          <p className="text-sm">
            {value.length > 0
              ? `${value.length} ${value.length === 1 ? "follower" : "followers"} selected`
              : "Select followers"}
          </p>
        </div>
        <ChevronRight className="h-4 w-4 text-muted-foreground" />
      </button>

      <FollowersDialog
        open={open}
        onOpenChange={setOpen}
        value={value}
        onSave={handleSave}
        disabledIds={disabledIds}
      />

      {disabledIds.length > 0 && (
        <p className="text-xs text-muted-foreground">
          Creator and assignee are automatically added as followers
        </p>
      )}
    </div>
  );
}
