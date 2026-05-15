"use client";

import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { useRoles } from "@/components/roles/hooks/use-roles";
import { RolesComparisonMatrix } from "@/components/roles/roles-comparison-matrix";
import { ListToolbar } from "@/components/shared/list-toolbar";
import { SearchInput } from "@/components/shared/search-input";
import { DataTable } from "@/components/shared/tables/data-table";
import { DataTableColumnHeader } from "@/components/shared/tables/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { useHasPermission } from "@/hooks/use-auth-access";
import type { UserRole } from "@pin/contracts/entities";
import { type ColumnDef } from "@tanstack/react-table";
import { Grid3X3, List, Lock, Plus, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

export default function RolesListPage() {
  const router = useRouter();
  const canWrite = useHasPermission("users.write");
  const { data: roles = [], isLoading, error } = useRoles();
  const [searchQuery, setSearchQuery] = useState("");
  const [view, setView] = useState<"list" | "compare">("list");

  useEffect(() => {
    if (!canWrite) router.replace("/settings");
  }, [canWrite, router]);

  const filteredRoles = useMemo(() => {
    if (!searchQuery) return roles;
    const query = searchQuery.toLowerCase();
    return roles.filter(
      (role: UserRole) =>
        role.name.toLowerCase().includes(query) ||
        role.description?.toLowerCase().includes(query),
    );
  }, [roles, searchQuery]);

  const handleRowClick = useCallback(
    (role: UserRole) => {
      router.push(`/settings/roles/${role.id}`);
    },
    [router],
  );

  const columns: ColumnDef<UserRole>[] = useMemo(
    () => [
      {
        accessorKey: "name",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Role" />
        ),
        size: 520,
        minSize: 320,
        maxSize: 680,
        cell: ({ row }) => {
          const role = row.original;
          return (
            <div className="min-w-0 py-1">
              <div className="flex items-center gap-2">
                {role.isLocked && (
                  <Lock className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                )}
                <span className="truncate font-medium">{role.name}</span>
              </div>
              {role.description ? (
                <span className="mt-0.5 block truncate text-sm text-muted-foreground">
                  {role.description}
                </span>
              ) : null}
            </div>
          );
        },
      },
      {
        accessorKey: "scope",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Scope" />
        ),
        size: 140,
        minSize: 100,
        maxSize: 160,
        cell: ({ row }) => {
          const scope = row.original.scope;
          return (
            <Badge
              variant="secondary"
              className={
                scope === "ALL"
                  ? "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30"
                  : scope === "OWN"
                    ? "bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30"
                    : "bg-gray-500/15 text-gray-700 dark:text-gray-300 border-gray-500/30"
              }
            >
              {scope === "ALL"
                ? "All Teams"
                : scope === "OWN"
                  ? "Own Only"
                  : "Assigned Teams"}
            </Badge>
          );
        },
      },
      {
        id: "userCount",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Users" />
        ),
        size: 100,
        minSize: 80,
        maxSize: 120,
        accessorFn: (row) => row.userCount ?? 0,
        cell: ({ row }) => {
          const count = row.original.userCount ?? 0;
          return (
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Users className="h-3.5 w-3.5" />
              <span className="text-sm">{count}</span>
            </div>
          );
        },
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
              <BreadcrumbPage>Roles</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => setView(view === "list" ? "compare" : "list")}
            className="inline-flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-full border transition-colors text-muted-foreground hover:text-foreground hover:bg-muted/50"
          >
            {view === "list" ? (
              <>
                <Grid3X3 className="h-3.5 w-3.5" />
                Compare
              </>
            ) : (
              <>
                <List className="h-3.5 w-3.5" />
                List
              </>
            )}
          </button>
          <Link
            href="/settings/roles/new"
            className="inline-flex items-center gap-1.5 text-sm font-medium pl-3 pr-3.5 py-1.5 rounded-full border transition-colors bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30 hover:bg-blue-500/25"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Role
          </Link>
        </div>
      </PageHeader>

      <div className="flex-1 overflow-y-auto">
        <div className="p-4 flex flex-col">
          {view === "list" ? (
            <>
              <ListToolbar>
                <SearchInput
                  value={searchQuery}
                  onChange={setSearchQuery}
                  placeholder="Search roles..."
                  className="max-sm:w-full max-sm:order-last"
                />
              </ListToolbar>

              <div className="mt-1">
                <DataTable
                  data={filteredRoles}
                  columns={columns}
                  hideHeader
                  isLoading={isLoading}
                  error={error instanceof Error ? error.message : undefined}
                  showActions={false}
                  onRowClick={handleRowClick}
                />
              </div>
            </>
          ) : (
            <div className="flex-1 overflow-auto">
              <RolesComparisonMatrix roles={roles} />
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}
