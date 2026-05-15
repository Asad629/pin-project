"use client";

import { SuppliersList } from "@/components/inventory/suppliers/suppliers-list";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { headerButtonStyles } from "@/components/shared/header-button";
import { useHasPermission } from "@/hooks/use-auth-access";
import type { Supplier } from "@pin/contracts/entities";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SuppliersPage() {
  const router = useRouter();
  const canWriteInventory = useHasPermission("inventory.write");

  const handleRowClick = (supplier: Supplier) => {
    router.push(`/inventory/suppliers/${supplier.id}`);
  };

  return (
    <PageShell>
      <PageHeader>
        <h1 className="text-lg font-semibold tracking-tight text-heading">
          Suppliers
        </h1>
        {canWriteInventory && (
          <div className="ml-auto">
            <Link
              href="/inventory/suppliers/new"
              className={headerButtonStyles("green")}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Supplier
            </Link>
          </div>
        )}
      </PageHeader>
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <SuppliersList onRowClick={handleRowClick} />
        </div>
      </div>
    </PageShell>
  );
}
