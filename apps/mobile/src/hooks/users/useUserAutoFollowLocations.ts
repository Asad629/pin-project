import { userKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";
import { getUserAutoFollowLocations } from "services/user";
import { useUserProfile } from "src/stores";

const useUserAutoFollowLocations = () => {
  const userProfile = useUserProfile();
  const userId = userProfile?.id;

  return useQuery({
    queryKey: userKeys.mobile.autoFollowLocations(userId),
    queryFn: async () => {
      if (!userId) return [];
      return getUserAutoFollowLocations(userId);
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

export default useUserAutoFollowLocations;
