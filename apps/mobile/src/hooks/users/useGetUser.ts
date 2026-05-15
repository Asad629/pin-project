import type { User } from "@pin/contracts/entities";
import { userKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";
import { getUser } from "services/user";

const useGetUser = (userId: string | undefined) => {
  const {
    data: user,
    isLoading,
    error,
  } = useQuery<User | null>({
    queryKey: userKeys.mobile.detail(userId),
    queryFn: async () => {
      if (!userId) return null;
      return await getUser(userId);
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  return {
    user,
    isLoading,
    error,
  };
};

export default useGetUser;
