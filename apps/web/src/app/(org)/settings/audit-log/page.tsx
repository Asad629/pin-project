"use client";

import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { AuditLogDetailSheet } from "@/components/settings/audit-log-detail-sheet";
import { useAuditLogs } from "@/components/settings/hooks/use-audit-log";
import { DateRangeFilter } from "@/components/shared/filters";
import { ListToolbar } from "@/components/shared/list-toolbar";
import { DataTable } from "@/components/shared/tables/data-table";
import { DataTableColumnHeader } from "@/components/shared/tables/data-table-column-header";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useHasPermission } from "@/hooks/use-auth-access";
import type { AuditLogEntry } from "@pin/contracts/entities";
import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

const PAGE_SIZE = 25;

const RESOURCE_OPTIONS = [
  { value: "all", label: "All Resources" },
  { value: "user", label: "User" },
  { value: "role", label: "Role" },
  { value: "department", label: "Department" },
  { value: "settings", label: "Settings" },
  { value: "location", label: "Location" },
  { value: "emergency_contact", label: "Emergency Contact" },
];

export default function AuditLogPage() {
  const router = useRouter();
  const canWrite = useHasPermission("settings.write");
  const [page, setPage] = useState(0);
  const [resource, setResource] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [selectedEntry, setSelectedEntry] = useState<AuditLogEntry | null>(
    null,
  );

  useEffect(() => {
    if (!canWrite) router.replace("/settings");
  }, [canWrite, router]);

  const filters = {
    resource: resource !== "all" ? resource : undefined,
    from: from || undefined,
    to: to || undefined,
  };

  const { data, isLoading, isFetching } = useAuditLogs(
    page,
    PAGE_SIZE,
    filters,
  );
  const entries = data?.data ?? [];
  const totalCount = data?.meta?.totalCount ?? 0;

  const handleResourceChange = useCallback((value: string) => {
    setResource(value);
    setPage(0);
  }, []);

  const columns: ColumnDef<AuditLogEntry>[] = useMemo(
    () => [
      {
        accessorKey: "actorName",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Member" />
        ),
        size: 300,
        cell: ({ row }) => (
          <div className="py-1">
            <div className="font-medium text-sm">{row.original.actorName}</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              {row.original.message}
            </div>
          </div>
        ),
      },
      {
        accessorKey: "action",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Action" />
        ),
        size: 180,
        cell: ({ row }) => (
          <code className="text-xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-mono">
            {row.original.action}
          </code>
        ),
      },
      {
        accessorKey: "occurredAt",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Time" />
        ),
        size: 160,
        cell: ({ row }) => (
          <span className="text-muted-foreground text-sm">
            {new Date(row.original.occurredAt).toLocaleString("en-US", {
              month: "short",
              day: "numeric",
              hour: "numeric",
              minute: "2-digit",
            })}
          </span>
        ),
      },
    ],
    [],
  );

  if (!canWrite) return null;

  return (
    <PageShell>
      <PageHeader>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/settings">Settings</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Audit Log</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </PageHeader>

      <div className="flex-1 overflow-y-auto">
        <div className="p-4 flex flex-col">
          <ListToolbar>
            <div className="flex items-end gap-3">
              <Select value={resource} onValueChange={handleResourceChange}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {RESOURCE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <DateRangeFilter
                from={from}
                to={to}
                onChange={(f, t) => {
                  setFrom(f ?? "");
                  setTo(t ?? "");
                  setPage(0);
                }}
              />
            </div>
          </ListToolbar>

          <div className="mt-1">
            <DataTable
              data={entries}
              columns={columns}
              hideHeader
              isLoading={isLoading}
              isFetching={isFetching && !isLoading}
              showActions={false}
              totalCount={totalCount}
              pageSize={PAGE_SIZE}
              currentPage={page}
              onPageChange={setPage}
              onRowClick={setSelectedEntry}
            />
          </div>
        </div>
      </div>
      <AuditLogDetailSheet
        entry={selectedEntry}
        onClose={() => setSelectedEntry(null)}
      />
    </PageShell>
  );
}
