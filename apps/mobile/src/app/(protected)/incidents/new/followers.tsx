import { useUsersData } from "hooks";
import FollowersPicker from "src/shared/components/screens/FollowersPicker";
import {
  useNewIncidentActions,
  useNewIncidentAssigneeId,
  useNewIncidentFollowers,
} from "src/stores/newIncidentStore";
import { useUserProfile } from "stores";

export default function IncidentFollowersScreen() {
  const followers = useNewIncidentFollowers();
  const assigneeId = useNewIncidentAssigneeId();
  const userProfile = useUserProfile();
  const { setFollowers } = useNewIncidentActions();
  const { data: allUsers } = useUsersData();

  const initialIds = followers.map((f) => f.id);
  const disabledUserIds = [userProfile?.id, assigneeId].filter(
    Boolean,
  ) as string[];

  return (
    <FollowersPicker
      initialFollowerIds={initialIds}
      disabledUserIds={disabledUserIds}
      onSave={(selectedIds) => {
        const selectedUsers =
          allUsers?.filter((u) => selectedIds.includes(u.id)) || [];
        setFollowers(selectedUsers);
      }}
    />
  );
}
