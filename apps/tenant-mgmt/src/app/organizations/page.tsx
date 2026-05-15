"use client";

import { AppSidebar } from "@/components/app-sidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { OrganizationsTab } from "@/features/organizations";

export default function OrganizationsPage() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="overflow-hidden bg-page">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-header-border bg-header px-4 backdrop-blur-xl">
          <SidebarTrigger />
          <h1 className="text-lg font-semibold tracking-tight text-heading">
            Organizations
          </h1>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-6 min-w-0 overflow-hidden">
          <div className="w-full min-w-0 overflow-hidden">
            <OrganizationsTab />
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
