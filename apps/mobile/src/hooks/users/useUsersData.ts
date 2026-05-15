import { userKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";

import { getUsers } from "services";

const useUsersData = (queryOptions = {}) => {
  const { data, ...queryResult } = useQuery({
    queryKey: userKeys.all(),
    queryFn: getUsers,
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    ...queryOptions,
  });

  const findUserById = (userId) => {
    if (!data) return null;

    const user = data.find((user) => user.id === userId);

    return user;
  };

  return {
    ...queryResult,
    data,
    findUserById,
  };
};

export default useUsersData;
