"use client";

import { clearAllSectionUrls } from "@/components/layout/section-url-tracker";
import { resetAllUserStores } from "@/lib/stores";
import { useAuthStore } from "@/lib/stores/auth-store";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { ReactNode, useEffect, useRef, useState } from "react";

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30000,
            refetchInterval: 5 * 60 * 1000,
            refetchOnWindowFocus: true,
            refetchOnMount: true,
            retry: 1,
          },
        },
      }),
  );

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const tenantId = useAuthStore((s) => s.tenant?.id ?? null);
  const prevAuth = useRef(isAuthenticated);
  const prevTenantId = useRef(tenantId);

  useEffect(() => {
    if (prevAuth.current && !isAuthenticated) {
      queryClient.clear();
      resetAllUserStores();
      clearAllSectionUrls();
    }
    prevAuth.current = isAuthenticated;
  }, [isAuthenticated, queryClient]);

  useEffect(() => {
    if (prevTenantId.current && tenantId && prevTenantId.current !== tenantId) {
      queryClient.clear();
      resetAllUserStores();
      clearAllSectionUrls();
    }
    prevTenantId.current = tenantId;
  }, [tenantId, queryClient]);

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </ThemeProvider>
  );
}
