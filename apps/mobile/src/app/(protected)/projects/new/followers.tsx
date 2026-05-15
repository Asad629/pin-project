import { useUsersData } from "hooks";
import React from "react";
import FollowersPicker from "src/shared/components/screens/FollowersPicker";
import {
  useNewProjectActions,
  useNewProjectFollowers,
} from "src/stores/newProjectStore";
import { useUserProfile } from "stores";

export default function NewProjectFollowersScreen() {
  const followers = useNewProjectFollowers();
  const userProfile = useUserProfile();
  const { setFollowers } = useNewProjectActions();
  const { data: allUsers } = useUsersData();

  const initialIds = followers.map((f) => f.id);
  const disabledUserIds = userProfile?.id ? [userProfile.id] : [];

  return (
    <FollowersPicker
      initialFollowerIds={initialIds}
      disabledUserIds={disabledUserIds}
      onSave={(selectedIds) => {
        const selected =
          allUsers?.filter((u) => selectedIds.includes(u.id)) ?? [];
        setFollowers(selected);
      }}
    />
  );
}
