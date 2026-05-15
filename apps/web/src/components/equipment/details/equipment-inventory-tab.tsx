"use client";

import {
  EQUIPMENT_INVENTORY_PAGE_SIZE,
  useEquipmentInventory,
} from "@/components/equipment/hooks/use-equipment-inventory";
import { DataTable } from "@/components/shared/tables/data-table";
import { useInventoryTableColumns } from "@/components/shared/tables/use-inventory-table-columns";
import type { Inventory } from "@pin/contracts/entities";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

interface EquipmentInventoryTabProps {
  equipmentId: string;
}

export function EquipmentInventoryTab({
  equipmentId,
}: EquipmentInventoryTabProps) {
  const router = useRouter();
  const columns = useInventoryTableColumns({ showLocation: true });
  const [currentPage, setCurrentPage] = useState(0);

  const { data, isLoading, error } = useEquipmentInventory(
    equipmentId,
    currentPage,
  );

  const inventory = data?.data ?? [];
  const totalCount = data?.meta?.totalCount ?? 0;

  const handleRowClick = useCallback(
    (item: Inventory) => {
      router.push(`/inventory/${item.id}`);
    },
    [router],
  );

  return (
    <DataTable
      data={inventory}
      columns={columns}
      hideHeader
      isLoading={isLoading}
      error={error instanceof Error ? error.message : undefined}
      showActions={false}
      onRowClick={handleRowClick}
      totalCount={totalCount}
      pageSize={EQUIPMENT_INVENTORY_PAGE_SIZE}
      currentPage={currentPage}
      onPageChange={setCurrentPage}
    />
  );
}
