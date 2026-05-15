"use client";

import { AppSidebar } from "@/components/layout/app-sidebar";
import { SectionUrlTracker } from "@/components/layout/section-url-tracker";
import { SidebarProvider } from "@/components/ui/sidebar";
import { useHydration } from "@/hooks/use-hydration";
import { ChatProvider } from "@/lib/providers/chat-provider";
import { useAuthStore } from "@/lib/stores";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

function AuthenticatedShell({ children }: { children: React.ReactNode }) {
  return (
    <ChatProvider>
      <SidebarProvider>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:top-2 focus:left-2 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:shadow-lg"
        >
          Skip to content
        </a>
        <SectionUrlTracker />
        <AppSidebar />
        {children}
      </SidebarProvider>
    </ChatProvider>
  );
}

export default function OrgLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const hydrated = useHydration();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.replace("/login");
    }
  }, [hydrated, isAuthenticated, router]);

  if (!hydrated || !isAuthenticated) return null;

  return <AuthenticatedShell>{children}</AuthenticatedShell>;
}
