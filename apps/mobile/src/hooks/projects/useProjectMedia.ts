import type { MediaOperation } from "@pin/contracts/common";
import type { Media } from "@pin/contracts/entities";
import { projectKeys } from "@pin/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getProjectMedia, updateProjectMedia } from "src/services";

const useProjectMedia = (projectId: string) => {
  const queryClient = useQueryClient();

  const invalidateMedia = () =>
    queryClient.invalidateQueries({
      queryKey: projectKeys.mobile.media(projectId),
    });

  const {
    data: media,
    isLoading,
    isFetching,
    refetch,
    ...queryResult
  } = useQuery<Media[] | null>({
    queryKey: projectKeys.mobile.media(projectId),
    queryFn: async () => await getProjectMedia(projectId),
    enabled: !!projectId,
  });

  const updateMedia = useMutation({
    mutationFn: ({ operation, mediaIds }: MediaOperation) =>
      updateProjectMedia(projectId!, operation, mediaIds),
    onSuccess: () => invalidateMedia(),
  });

  return {
    ...queryResult,
    media,
    isLoading,
    isFetching,
    refetch,
    updateProjectMedia: updateMedia.mutateAsync,
  };
};

export default useProjectMedia;
