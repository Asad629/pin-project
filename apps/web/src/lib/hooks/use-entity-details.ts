import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

interface UseEntityDetailsOptions {
  enabled?: boolean;
}

export function useEntityDetails<T>(
  queryKey: readonly unknown[],
  endpoint: string,
  id: string | null | undefined,
  options?: UseEntityDetailsOptions,
) {
  return useQuery({
    queryKey: [...queryKey, id],
    queryFn: async () => {
      if (!id) return null;
      const response = await api.get<{ data: T }>(`${endpoint}/${id}`);
      return response.data;
    },
    enabled: (options?.enabled ?? true) && !!id,
  });
}
