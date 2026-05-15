import { useLocalSearchParams } from "expo-router";
import React, { useCallback, useState } from "react";
import { Spinner } from "shared/components";
import FollowersPicker from "shared/components/screens/FollowersPicker";
import { toast } from "sonner-native";
import { useProjectDetails, useProjectFollowers } from "src/hooks/projects";
import { useUserProfile } from "stores";

export default function ProjectFollowersScreen() {
  const { id: projectId } = useLocalSearchParams<{ id: string }>();
  const userProfile = useUserProfile();
  const { project } = useProjectDetails(projectId);
  const { followers, updateProjectFollowers } = useProjectFollowers(projectId);
  const [isSaving, setIsSaving] = useState(false);

  const initialFollowerIds = (followers ?? project?.followers ?? []).map(
    (f) => f.id,
  );
  const disabledUserIds = Array.from(
    new Set(
      [project?.createdBy?.id, userProfile?.id].filter(Boolean) as string[],
    ),
  );

  const handleSave = useCallback(
    async (selectedIds: string[]) => {
      if (selectedIds.length === 0) {
        toast.error(
          "A project must have at least one follower. Add someone else before removing the last follower.",
        );
        return;
      }
      setIsSaving(true);
      try {
        await updateProjectFollowers(selectedIds);
      } catch (error) {
        console.error("Error updating project followers:", error);
        toast.error("Failed to update followers");
      } finally {
        setIsSaving(false);
      }
    },
    [updateProjectFollowers],
  );

  if (!project) return <Spinner />;

  return (
    <FollowersPicker
      mode="edit"
      initialFollowerIds={initialFollowerIds}
      disabledUserIds={disabledUserIds}
      onSave={handleSave}
      isSaving={isSaving}
    />
  );
}
