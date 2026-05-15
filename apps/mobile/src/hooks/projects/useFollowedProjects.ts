import type { ProjectsListResponse } from "@pin/contracts/entities";
import { projectKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";
import { getMyProjectsList } from "src/services";

const useFollowedProjects = (limit = 5) => {
  return useQuery<ProjectsListResponse>({
    queryKey: projectKeys.mobile.followed(limit),
    queryFn: () => getMyProjectsList({ status: "ACTIVE", limit, offset: 0 }),
  });
};

export default useFollowedProjects;
