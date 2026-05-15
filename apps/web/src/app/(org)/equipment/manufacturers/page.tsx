"use client";

import { ManufacturersList } from "@/components/equipment/manufacturers/manufacturers-list";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { headerButtonStyles } from "@/components/shared/header-button";
import { useHasPermission } from "@/hooks/use-auth-access";
import type { Manufacturer } from "@pin/contracts/entities";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ManufacturersPage() {
  const router = useRouter();
  const canWriteEquipment = useHasPermission("equipment.write");

  const handleRowClick = (manufacturer: Manufacturer) => {
    router.push(`/equipment/manufacturers/${manufacturer.id}`);
  };

  return (
    <PageShell>
      <PageHeader>
        <h1 className="text-lg font-semibold tracking-tight text-heading">
          Manufacturers
        </h1>
        {canWriteEquipment && (
          <div className="ml-auto">
            <Link
              href="/equipment/manufacturers/new"
              className={headerButtonStyles("orange")}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Manufacturer
            </Link>
          </div>
        )}
      </PageHeader>
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <ManufacturersList onRowClick={handleRowClick} />
        </div>
      </div>
    </PageShell>
  );
}
