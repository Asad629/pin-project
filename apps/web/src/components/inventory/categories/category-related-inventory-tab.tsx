"use client";

import { useInventoryByCategory } from "@/components/inventory/hooks/use-inventory";
import { DataTable } from "@/components/shared/tables/data-table";
import { useInventoryTableColumns } from "@/components/shared/tables/use-inventory-table-columns";
import type { Inventory } from "@pin/contracts/entities";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

const PAGE_SIZE = 25;

interface CategoryRelatedInventoryTabProps {
  categoryId: string;
}

export function CategoryRelatedInventoryTab({
  categoryId,
}: CategoryRelatedInventoryTabProps) {
  const router = useRouter();
  const columns = useInventoryTableColumns({ showLocation: true });
  const [page, setPage] = useState(0);

  const { data, isLoading, error } = useInventoryByCategory(
    categoryId,
    page,
    PAGE_SIZE,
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
      pageSize={PAGE_SIZE}
      currentPage={page}
      onPageChange={setPage}
    />
  );
}
