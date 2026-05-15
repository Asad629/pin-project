import React from "react";
import FollowersPicker from "shared/components/screens/FollowersPicker";
import {
  useIncidentActions,
  useIncidentFollowerIds,
} from "src/stores/incidentStore";

export default function ConvertToIncidentFollowersScreen() {
  const selectedFollowerIds = useIncidentFollowerIds();
  const { setSelectedFollowerIds } = useIncidentActions();

  return (
    <FollowersPicker
      mode="edit"
      initialFollowerIds={Array.from(selectedFollowerIds)}
      onSave={(ids) => setSelectedFollowerIds(new Set(ids))}
      title="Select Followers"
    />
  );
}
