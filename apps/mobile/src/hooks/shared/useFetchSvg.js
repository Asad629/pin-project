import { assetKeys } from "@pin/query-keys";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

import { getSvg } from "services";

const useFetchSvg = () => {
  const queryClient = useQueryClient();

  const fetchSvg = useCallback(
    async (url) => {
      if (!url) return null;
      try {
        return await queryClient.fetchQuery({
          queryKey: assetKeys.svg(url),
          queryFn: () => getSvg(url),
          staleTime: 5 * 60 * 1000,
          gcTime: 10 * 60 * 1000,
        });
      } catch (error) {
        console.warn("Error fetching SVG:", url, error);
        return null;
      }
    },
    [queryClient],
  );

  return fetchSvg;
};

// Synchronous hook for use in React components
export const useSvg = (url) => {
  const { data } = useQuery({
    queryKey: assetKeys.svg(url),
    queryFn: () => getSvg(url),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    enabled: !!url,
  });

  return data || null;
};

export default useFetchSvg;
