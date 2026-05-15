"use client";

import { AlertBox } from "@/components/shared/alert-box";
import { FollowersDialog } from "@/components/shared/dialogs/followers-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import type { User } from "@pin/contracts/entities";
import { ChevronRight, Lock, Shield } from "lucide-react";
import { useState } from "react";

interface CloseIncidentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onClose: (followerIds: string[]) => Promise<void>;
  isLoading: boolean;
  currentFollowers: User[];
}

export function CloseIncidentDialog({
  open,
  onOpenChange,
  onClose,
  isLoading,
  currentFollowers,
}: CloseIncidentDialogProps) {
  const [selectedFollowers, setSelectedFollowers] =
    useState<User[]>(currentFollowers);
  const [followersDialogOpen, setFollowersDialogOpen] = useState(false);

  const handleConfirm = async () => {
    await onClose(selectedFollowers.map((f) => f.id));
  };

  const handleOpenChange = (value: boolean) => {
    if (!value) {
      setSelectedFollowers(currentFollowers);
    }
    onOpenChange(value);
  };

  const handleFollowersSave = (followers: User[]) => {
    setSelectedFollowers(followers);
    setFollowersDialogOpen(false);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-w-lg p-0 flex flex-col overflow-hidden">
          <div className="p-6 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center shrink-0">
                <Lock className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="font-semibold text-foreground">Close Incident</p>
                <p className="text-sm text-muted-foreground">
                  Review access before closing
                </p>
              </div>
            </div>

            <AlertBox
              variant="error"
              title="After closing:"
              titleClassName="text-sm font-semibold text-red-600"
              className="rounded-xl p-4"
            >
              <ul className="space-y-1.5 text-sm text-red-600">
                <li>
                  &bull; Only users with incident access and selected followers
                  can view
                </li>
                <li>
                  &bull; Accessible via List &rarr; Incidents &rarr; Completed
                </li>
                <li>&bull; Incident record is permanently retained</li>
              </ul>
            </AlertBox>

            <div className="space-y-3">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Who retains access
              </p>
              <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-red-600">
                      Users with Incident Access
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Always have access
                    </p>
                  </div>
                </div>
                <Lock className="w-4 h-4 text-foreground" />
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Followers
              </p>
              <button
                type="button"
                onClick={() => setFollowersDialogOpen(true)}
                className="w-full rounded-xl border border-border p-4 flex items-center justify-between hover:bg-muted/50 transition-colors text-left"
              >
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {selectedFollowers.length > 0
                      ? `${selectedFollowers.length} follower${selectedFollowers.length > 1 ? "s" : ""} selected`
                      : "No followers selected"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Click to select who can view this incident
                  </p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground/70" />
              </button>
            </div>
          </div>

          <div className="px-6 py-4 border-t flex gap-3 shrink-0">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => handleOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              className="flex-1 bg-red-600 hover:bg-red-700 text-white"
              onClick={handleConfirm}
              disabled={isLoading}
            >
              {isLoading && <Spinner className="h-4 w-4 mr-2" />}
              Close Incident
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <FollowersDialog
        open={followersDialogOpen}
        onOpenChange={setFollowersDialogOpen}
        value={selectedFollowers}
        onSave={handleFollowersSave}
      />
    </>
  );
}
