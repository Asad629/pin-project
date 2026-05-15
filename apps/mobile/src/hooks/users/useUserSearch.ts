import type { User } from "@pin/contracts/entities";
import { userKeys } from "@pin/query-keys";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { searchUsers } from "services";

export const useUserSearch = (
  searchQuery: string | null | undefined,
  limit: number = 5,
) => {
  return useQuery<User[]>({
    queryKey: userKeys.search(searchQuery),
    queryFn: async () => {
      if (!searchQuery || searchQuery.length === 0) return [];
      return await searchUsers(searchQuery, limit);
    },
    enabled: !!searchQuery && searchQuery.length > 0,
    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    placeholderData: keepPreviousData,
  });
};

export default useUserSearch;
