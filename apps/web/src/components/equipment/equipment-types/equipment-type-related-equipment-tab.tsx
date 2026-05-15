"use client";

import { useEquipmentByType } from "@/components/equipment/hooks/use-equipment";
import { DataTable } from "@/components/shared/tables/data-table";
import { useEquipmentTableColumns } from "@/components/shared/tables/use-equipment-table-columns";
import type { Equipment } from "@pin/contracts/entities";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

const PAGE_SIZE = 25;

interface EquipmentTypeRelatedEquipmentTabProps {
  equipmentTypeId: string;
}

export function EquipmentTypeRelatedEquipmentTab({
  equipmentTypeId,
}: EquipmentTypeRelatedEquipmentTabProps) {
  const router = useRouter();
  const columns = useEquipmentTableColumns({ showLocation: true });
  const [page, setPage] = useState(0);

  const {
    data: response,
    isLoading,
    error,
  } = useEquipmentByType(equipmentTypeId, page, PAGE_SIZE);

  const equipment = response?.data ?? [];
  const totalCount = response?.meta?.totalCount ?? 0;

  const handleRowClick = useCallback(
    (item: Equipment) => {
      router.push(`/equipment/${item.id}`);
    },
    [router],
  );

  return (
    <DataTable
      data={equipment}
      columns={columns}
      hideHeader
      isLoading={isLoading}
      error={error instanceof Error ? error.message : undefined}
      showActions={false}
      onRowClick={handleRowClick}
      totalCount={totalCount}
      pageSize={PAGE_SIZE}
      currentPage={page}
      onPageChange={setPage}
    />
  );
}
