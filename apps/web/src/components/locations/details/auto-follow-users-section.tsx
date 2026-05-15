"use client";

import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { SectionCard } from "@/components/shared/cards/section-card";
import { UsersMultiselectDialog } from "@/components/shared/dialogs/users-multiselect-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  useLocationAutoFollowUsers,
  useUpdateLocationAutoFollowUsers,
} from "@/components/users/hooks/use-auto-follow-locations";
import { useHasPermission } from "@/hooks/use-auth-access";
import { Bell, Pencil, Users } from "lucide-react";
import { useMemo, useState } from "react";

interface AutoFollowUsersSectionProps {
  locationId: string;
  locationName: string;
}

export function AutoFollowUsersSection({
  locationId,
  locationName,
}: AutoFollowUsersSectionProps) {
  const canWriteLocations = useHasPermission("locations.write");
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const { data: users = [], isLoading } = useLocationAutoFollowUsers(
    canWriteLocations ? locationId : "",
  );
  const updateMutation = useUpdateLocationAutoFollowUsers();

  const initialUserIds = useMemo(() => users.map((u) => u.id), [users]);

  if (!canWriteLocations) return null;

  const handleConfirm = async (userIds: string[]) => {
    await updateMutation.mutateAsync({ locationId, userIds });
    setIsPickerOpen(false);
  };

  return (
    <>
      <SectionCard>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 shrink-0">
              <Bell className="h-4 w-4 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <span className="text-sm font-semibold text-foreground block">
                Auto-Follow Users
              </span>
              <p className="text-xs text-muted-foreground mt-1">
                These users will automatically follow any pin created at this
                location.
              </p>
            </div>
          </div>
          {canWriteLocations && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsPickerOpen(true)}
            >
              <Pencil className="h-3.5 w-3.5 mr-1.5" />
              Edit
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Spinner className="h-6 w-6" />
          </div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Users className="h-10 w-10 text-muted-foreground/70 mb-2" />
            <p className="text-sm text-muted-foreground">
              No auto-follow users
            </p>
            {canWriteLocations && (
              <p className="text-xs text-muted-foreground/70 mt-1">
                Click Edit to add users
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-1">
            {users.map((user) => (
              <div
                key={user.id}
                className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-muted/50 transition-colors"
              >
                <UserAvatar user={user} size={32} />
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-medium text-foreground block truncate">
                    {user.firstName} {user.lastName}
                  </span>
                  <span className="text-xs text-muted-foreground block truncate">
                    {user.email}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {canWriteLocations && (
        <UsersMultiselectDialog
          open={isPickerOpen}
          onOpenChange={setIsPickerOpen}
          initialUserIds={initialUserIds}
          onConfirm={handleConfirm}
          isSubmitting={updateMutation.isPending}
          title="Auto-Follow Users"
          description={`Choose users who should automatically follow pins created at ${locationName}.`}
          confirmLabel="Save"
        />
      )}
    </>
  );
}
