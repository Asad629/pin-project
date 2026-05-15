"use client";

import { CategoriesList } from "@/components/inventory/categories/categories-list";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { headerButtonStyles } from "@/components/shared/header-button";
import { useHasPermission } from "@/hooks/use-auth-access";
import type { InventoryCategory } from "@pin/contracts/entities";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function InventoryCategoriesPage() {
  const router = useRouter();
  const canWriteInventory = useHasPermission("inventory.write");

  const handleRowClick = (category: InventoryCategory) => {
    router.push(`/inventory/categories/${category.id}`);
  };

  return (
    <PageShell>
      <PageHeader>
        <h1 className="text-lg font-semibold tracking-tight text-heading">
          Inventory Categories
        </h1>
        {canWriteInventory && (
          <div className="ml-auto">
            <Link
              href="/inventory/categories/new"
              className={headerButtonStyles("green")}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Category
            </Link>
          </div>
        )}
      </PageHeader>
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <CategoriesList onRowClick={handleRowClick} />
        </div>
      </div>
    </PageShell>
  );
}
