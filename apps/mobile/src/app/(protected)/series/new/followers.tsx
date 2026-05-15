import { useUsersData } from "hooks";
import FollowersPicker from "src/shared/components/screens/FollowersPicker";
import { useUserProfile } from "src/stores";
import {
  useNewSeriesActions,
  useNewSeriesState,
} from "src/stores/newSeriesStore";

export default function SeriesFollowersScreen() {
  const state = useNewSeriesState();
  const actions = useNewSeriesActions();
  const userProfile = useUserProfile();
  const { data: allUsers } = useUsersData();

  const initialIds = state.followers.map((f) => f.id);
  const disabledUserIds = [userProfile?.id, state.assignee?.user?.id].filter(
    Boolean,
  ) as string[];

  return (
    <FollowersPicker
      initialFollowerIds={initialIds}
      disabledUserIds={disabledUserIds}
      onSave={(selectedIds) => {
        const selectedUsers =
          allUsers?.filter((u) => selectedIds.includes(u.id)) || [];
        actions.setFollowers(selectedUsers);
      }}
    />
  );
}
