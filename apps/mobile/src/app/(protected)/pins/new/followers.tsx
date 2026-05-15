import { useUsersData } from "hooks";
import FollowersPicker from "src/shared/components/screens/FollowersPicker";
import {
  useAssignee,
  useFollowers,
  useNewPinActions,
  useUserProfile,
} from "src/stores";

export default function PinFollowersScreen() {
  const followers = useFollowers();
  const assignee = useAssignee();
  const userProfile = useUserProfile();
  const { setFollowers } = useNewPinActions();
  const { data: allUsers } = useUsersData();

  const initialIds = followers.map((f) => f.id);
  const disabledUserIds = [userProfile?.id, assignee?.user?.id].filter(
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
