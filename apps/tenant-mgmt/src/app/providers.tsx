"use client";

import { setClerkToken } from "@/lib/clerk-auth";
import { useAuth } from "@clerk/nextjs";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";

function ClerkTokenSync() {
  const { getToken, isSignedIn } = useAuth();

  useEffect(() => {
    if (!isSignedIn) return;

    let mounted = true;
    const sync = async () => {
      const token = await getToken();
      if (mounted) setClerkToken(token);
    };
    sync();
    const interval = setInterval(sync, 50_000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [getToken, isSignedIn]);

  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ClerkTokenSync />
      {children}
    </QueryClientProvider>
  );
}
