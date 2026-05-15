"use client";

import { DataTable } from "@/components/data-table";
import { DataTableColumnHeader } from "@/components/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Tenant } from "@pin/contracts/entities";
import { type ColumnDef } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useOrganizations } from "../hooks/use-organizations";

const columns: ColumnDef<Tenant>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Organization" />
    ),
    cell: ({ row }) => (
      <div>
        <div className="font-medium">{row.original.name}</div>
        <div className="text-sm text-muted-foreground">{row.original.code}</div>
      </div>
    ),
  },
  {
    accessorKey: "plan",
    header: "Plan",
    cell: ({ row }) => (
      <Badge variant="outline" className="capitalize">
        {row.original.plan}
      </Badge>
    ),
  },
  {
    accessorKey: "active",
    header: "Status",
    cell: ({ row }) => (
      <Badge variant={row.original.active ? "default" : "secondary"}>
        {row.original.active ? "Active" : "Inactive"}
      </Badge>
    ),
  },
  {
    accessorKey: "createdAt",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Created" />
    ),
    cell: ({ row }) => {
      const date = row.original.createdAt;
      return date ? new Date(date).toLocaleDateString() : "-";
    },
  },
];

type OrganizationsTabProps = {
  showTableHeaderAction?: boolean;
  onRegisterCreateAction?: (openAction: () => void) => void;
};

export function OrganizationsTab({
  showTableHeaderAction = true,
  onRegisterCreateAction,
}: OrganizationsTabProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const { data: organizations = [], isLoading, error } = useOrganizations();

  const filteredOrganizations = useMemo(() => {
    if (!searchQuery) return organizations;
    const query = searchQuery.toLowerCase();
    return organizations.filter(
      (org: Tenant) =>
        org.name.toLowerCase().includes(query) ||
        org.code.toLowerCase().includes(query),
    );
  }, [organizations, searchQuery]);

  const handleRowClick = (organization: Tenant) => {
    router.push(`/organizations/${organization.id}`);
  };

  const handleCreate = useCallback(() => {
    router.push("/organizations/new");
  }, [router]);

  useEffect(() => {
    onRegisterCreateAction?.(handleCreate);
  }, [onRegisterCreateAction, handleCreate]);

  if (error) {
    return (
      <div className="p-4 text-red-500">
        Error loading organizations: {error.message}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <DataTable
        columns={columns}
        data={filteredOrganizations}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        countLabel="organizations"
        headerAction={
          showTableHeaderAction ? (
            <Button size="sm" className="h-8" onClick={handleCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Create
            </Button>
          ) : undefined
        }
        isLoading={isLoading}
        showActions={false}
        onRowClick={handleRowClick}
      />
    </div>
  );
}
