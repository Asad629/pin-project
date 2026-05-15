import { api } from "@/lib/api";
import { settingsKeys } from "@pin/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

interface EmailSubscription {
  subscribed: boolean;
}

export function useEmailSubscription() {
  return useQuery<EmailSubscription>({
    queryKey: settingsKeys.emailSubscription(),
    queryFn: async () => {
      const res = await api.get<{ data: EmailSubscription }>(
        "/emails/subscription/me",
      );
      return res.data;
    },
  });
}

export function useUpdateEmailSubscription() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ subscribed }: EmailSubscription) => {
      const res = await api.put<{ data: EmailSubscription }>(
        "/emails/subscription/me",
        { subscribed },
      );
      return res.data;
    },
    onSuccess: (data, variables) => {
      queryClient.setQueryData(settingsKeys.emailSubscription(), data);
      queryClient.invalidateQueries({
        queryKey: settingsKeys.emailSubscription(),
      });
      toast.success(
        variables.subscribed
          ? "Daily summary emails enabled"
          : "Daily summary emails disabled",
      );
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update email subscription");
    },
  });
}
