"use client";

import { EquipmentTypesList } from "@/components/equipment/equipment-types/equipment-types-list";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { headerButtonStyles } from "@/components/shared/header-button";
import { useHasPermission } from "@/hooks/use-auth-access";
import type { EquipmentType } from "@pin/contracts/entities";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function EquipmentTypesPage() {
  const router = useRouter();
  const canWriteEquipment = useHasPermission("equipment.write");

  const handleRowClick = (type: EquipmentType) => {
    router.push(`/equipment/types/${type.id}`);
  };

  return (
    <PageShell>
      <PageHeader>
        <h1 className="text-lg font-semibold tracking-tight text-heading">
          Equipment Types
        </h1>
        {canWriteEquipment && (
          <div className="ml-auto">
            <Link
              href="/equipment/types/new"
              className={headerButtonStyles("orange")}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Type
            </Link>
          </div>
        )}
      </PageHeader>
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <EquipmentTypesList onRowClick={handleRowClick} />
        </div>
      </div>
    </PageShell>
  );
}
