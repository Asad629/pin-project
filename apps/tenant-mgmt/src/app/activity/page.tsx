"use client";

import { AppSidebar } from "@/components/app-sidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Spinner } from "@/components/ui/spinner";
import { api } from "@/lib/api";
import type { PlatformAuditLogEntry } from "@pin/contracts/tenants";
import { tenantManagementKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";

function formatDate(iso: string) {
  const date = new Date(iso);
  return {
    date: date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    }),
    time: date.toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
    }),
  };
}

function LogRow({ log }: { log: PlatformAuditLogEntry }) {
  const initials =
    log.actorName
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "?";
  const { date, time } = formatDate(log.occurredAt);

  return (
    <tr className="border-b border-border last:border-b-0 hover:bg-muted/30 transition-colors">
      <td className="py-3 px-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center shrink-0 text-xs font-medium text-white">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground truncate">
              {log.actorName}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {log.message || log.action}
            </p>
          </div>
        </div>
      </td>
      <td className="py-3 px-4">
        <code className="text-xs text-muted-foreground font-mono">
          {log.action}
        </code>
      </td>
      <td className="py-3 px-4">
        <span className="text-xs text-muted-foreground font-mono">
          {log.ipAddress || "—"}
        </span>
      </td>
      <td className="py-3 px-4 text-right whitespace-nowrap">
        <p className="text-xs text-muted-foreground">{date}</p>
        <p className="text-xs text-muted-foreground">{time}</p>
      </td>
    </tr>
  );
}

export default function AuditLogPage() {
  const { data: logs, isLoading } = useQuery({
    queryKey: tenantManagementKeys.auditLogs(),
    queryFn: async () => {
      const response = await api.getAuditLogs();
      return response.data || [];
    },
    staleTime: 30 * 1000,
  });

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="overflow-hidden bg-page">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-header-border bg-header px-4 backdrop-blur-xl">
          <SidebarTrigger />
          <h1 className="text-lg font-semibold tracking-tight text-heading">
            Audit Log
          </h1>
        </header>
        <div className="flex flex-1 flex-col p-4 pt-6 min-w-0 overflow-auto">
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Spinner className="h-5 w-5" />
                <span>Loading...</span>
              </div>
            </div>
          )}

          {!isLoading && (!logs || logs.length === 0) && (
            <div className="flex items-center justify-center py-12">
              <p className="text-sm text-muted-foreground">
                No audit logs recorded yet.
              </p>
            </div>
          )}

          {!isLoading && logs && logs.length > 0 && (
            <div className="rounded-lg border bg-card overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-muted/40">
                    <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider py-2.5 px-4">
                      Member
                    </th>
                    <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider py-2.5 px-4">
                      Action
                    </th>
                    <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider py-2.5 px-4">
                      IP
                    </th>
                    <th className="text-right text-xs font-medium text-muted-foreground uppercase tracking-wider py-2.5 px-4">
                      Time
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <LogRow key={log.id} log={log} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
