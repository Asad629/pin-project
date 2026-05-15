"use client";

import { useLocationEquipment } from "@/components/locations/hooks/use-locations";
import { DataTable } from "@/components/shared/tables/data-table";
import { useEquipmentTableColumns } from "@/components/shared/tables/use-equipment-table-columns";
import type { Equipment, LocationData } from "@pin/contracts/entities";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

const PAGE_SIZE = 25;

interface LocationEquipmentTabProps {
  location: LocationData;
}

export function LocationEquipmentTab({ location }: LocationEquipmentTabProps) {
  const router = useRouter();
  const columns = useEquipmentTableColumns({ showLocation: false });
  const [page, setPage] = useState(0);

  const {
    data: response,
    isLoading,
    error,
  } = useLocationEquipment(location.id, page, PAGE_SIZE);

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
