"use client";

import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { ProfilePictureUpload } from "@/components/shared/avatars/profile-picture-upload";
import { SectionCard } from "@/components/shared/cards/section-card";
import { LocationsMultiselectDialog } from "@/components/shared/dialogs/locations-multiselect-dialog";
import { InfoField } from "@/components/shared/info-field";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  useUpdateUserAutoFollowLocations,
  useUserAutoFollowLocations,
} from "@/components/users/hooks/use-auto-follow-locations";
import { useHasPermission } from "@/hooks/use-auth-access";
import { useAuthStore } from "@/lib/stores";
import { formatDateAtTime, getFullName } from "@/lib/utils";
import type { User } from "@pin/contracts/entities";
import { Bell, ChevronRight, Mail, MapPin, Pencil, Phone } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

interface UserInfoTabProps {
  user: User;
}

export function UserInfoTab({ user }: UserInfoTabProps) {
  const canWrite = useHasPermission("users.write");
  const currentUserId = useAuthStore((state) => state.user?.id);
  const isSelf = currentUserId === user.id;
  const showAutoFollow = canWrite || isSelf;
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const { data: autoFollowLocations = [], isLoading: autoFollowLoading } =
    useUserAutoFollowLocations(showAutoFollow ? user.id : "");
  const updateAutoFollow = useUpdateUserAutoFollowLocations();
  const initialSelection = useMemo(
    () =>
      autoFollowLocations.map((loc) => ({
        id: loc.id,
        name: loc.name,
        building: loc.building,
      })),
    [autoFollowLocations],
  );
  const handleConfirmAutoFollow = async (locationIds: string[]) => {
    await updateAutoFollow.mutateAsync({ userId: user.id, locationIds });
    setIsPickerOpen(false);
  };

  return (
    <>
      <SectionCard>
        <div className="flex items-center gap-4">
          <ProfilePictureUpload
            userId={user.id}
            user={user}
            size={64}
            canEdit={isSelf}
          />
          <div className="flex-1">
            <h1 className="text-xl font-semibold tracking-tight text-heading">
              {getFullName(user)}
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {user.role.name}
            </p>
          </div>
        </div>
      </SectionCard>

      <SectionCard>
        <span className="text-sm font-medium text-foreground block mb-3">
          Contact Information
        </span>
        <div className="space-y-3">
          <InfoField
            icon={<Mail className="w-4 h-4" />}
            color="blue"
            label="Email"
          >
            <a
              href={`mailto:${user.email}`}
              className="text-sm text-blue-600 hover:underline"
            >
              {user.email}
            </a>
          </InfoField>
          {user.phone && (
            <InfoField
              icon={<Phone className="w-4 h-4" />}
              color="green"
              label="Phone"
            >
              <a
                href={`tel:${user.phone}`}
                className="text-sm text-foreground hover:underline"
              >
                {user.phone}
              </a>
            </InfoField>
          )}
        </div>
      </SectionCard>

      <SectionCard>
        <span className="text-sm font-medium text-foreground block mb-3">
          Teams
        </span>
        {user.departments && user.departments.length > 0 ? (
          <div className="max-h-64 overflow-y-auto space-y-0.5 -mx-1 px-1">
            {user.departments.map((dept) => (
              <Link
                key={dept.id}
                href={`/teams/${dept.id}`}
                className="flex items-center gap-2 px-2 py-1.5 -mx-2 rounded-md hover:bg-muted/50 transition-colors group"
              >
                <DepartmentIcon
                  department={dept}
                  containerSize={24}
                  size={14}
                />
                <span className="text-sm font-medium text-foreground group-hover:text-blue-600 transition-colors flex-1 truncate">
                  {dept.name}
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/70 group-hover:text-blue-600 transition-colors" />
              </Link>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <DepartmentIcon
              department={undefined}
              containerSize={24}
              size={14}
            />
            <span className="text-sm text-muted-foreground">
              No teams assigned
            </span>
          </div>
        )}
      </SectionCard>

      {showAutoFollow && (
        <SectionCard>
          <div className="flex items-start justify-between gap-6 mb-4">
            <div className="flex items-start gap-3 max-w-md">
              <Bell className="h-4 w-4 text-purple-600 dark:text-purple-400 mt-0.5 shrink-0" />
              <div>
                <span className="text-sm font-semibold text-foreground block">
                  Auto-Follow Locations
                </span>
                <p className="text-xs text-muted-foreground mt-1">
                  {isSelf && !canWrite
                    ? "Pins created at these locations are automatically added to your followed list. Configured by an admin."
                    : `Pins created at these locations will automatically add ${user.firstName} as a follower, regardless of their role.`}
                </p>
              </div>
            </div>
            {canWrite && (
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

          {autoFollowLoading ? (
            <div className="flex items-center justify-center py-6">
              <Spinner className="h-6 w-6" />
            </div>
          ) : autoFollowLocations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <MapPin className="h-8 w-8 text-muted-foreground/70 mb-2" />
              <p className="text-sm text-muted-foreground">
                No auto-follow locations
              </p>
              {canWrite && (
                <p className="text-xs text-muted-foreground/70 mt-1">
                  Click Edit to add locations
                </p>
              )}
            </div>
          ) : (
            <div className="max-h-64 overflow-y-auto space-y-1 -mx-1 px-1">
              {autoFollowLocations.map((loc) => (
                <Link
                  key={loc.id}
                  href={`/locations/${loc.id}`}
                  className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-muted/50 transition-colors group"
                >
                  <span className="text-sm font-medium text-foreground group-hover:text-blue-600 transition-colors flex-1 truncate">
                    {loc.name}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/70 group-hover:text-blue-600 transition-colors" />
                </Link>
              ))}
            </div>
          )}

          {canWrite && (
            <LocationsMultiselectDialog
              open={isPickerOpen}
              onOpenChange={setIsPickerOpen}
              initialSelection={initialSelection}
              onConfirm={handleConfirmAutoFollow}
              isSubmitting={updateAutoFollow.isPending}
              title="Auto-Follow Locations"
              description={`Choose locations where ${user.firstName} should automatically follow new pins.`}
              confirmLabel="Save"
            />
          )}
        </SectionCard>
      )}

      {canWrite && (
        <SectionCard>
          <span className="text-sm font-medium text-foreground block mb-3">
            Details
          </span>
          <div className="divide-y divide-border">
            <div className="py-3 first:pt-0">
              <span className="text-xs text-muted-foreground block mb-1">
                User ID
              </span>
              <span className="text-sm text-foreground font-mono">
                {user.id}
              </span>
            </div>
            <div className="py-3">
              <span className="text-xs text-muted-foreground block mb-1">
                Created
              </span>
              <span className="text-sm text-foreground">
                {formatDateAtTime(user.createdAt)}
              </span>
            </div>
          </div>
        </SectionCard>
      )}
    </>
  );
}
