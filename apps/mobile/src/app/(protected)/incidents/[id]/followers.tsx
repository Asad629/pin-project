import { useLocalSearchParams } from "expo-router";
import React, { useCallback, useState } from "react";
import { Spinner } from "shared/components";
import FollowersPicker from "shared/components/screens/FollowersPicker";
import { useIncidentDetails } from "src/hooks/incidents";
import { useUserProfile } from "stores";

export default function IncidentFollowersScreen() {
  const { id: incidentId } = useLocalSearchParams<{ id: string }>();
  const userProfile = useUserProfile();
  const { incident, updateFollowers } = useIncidentDetails(incidentId);

  const [isSaving, setIsSaving] = useState(false);

  const followers = incident?.followers || [];
  const initialFollowerIds = followers.map((f) => f.id);
  const disabledUserIds = [userProfile.id].filter(Boolean) as string[];

  const handleSave = useCallback(
    async (selectedIds: string[]) => {
      setIsSaving(true);
      try {
        await updateFollowers({ incidentId, followerIds: selectedIds });
      } catch (error) {
        console.error("Error updating followers:", error);
      } finally {
        setIsSaving(false);
      }
    },
    [incidentId, updateFollowers],
  );

  if (!incident) return <Spinner />;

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
