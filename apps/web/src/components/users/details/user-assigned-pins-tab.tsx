"use client";

import { DataTable } from "@/components/shared/tables/data-table";
import { usePinTableColumns } from "@/components/shared/tables/use-pin-table-columns";
import { useUserAssignedPins } from "@/components/users/hooks/use-users";
import type { Pin, User } from "@pin/contracts/entities";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

const PAGE_SIZE = 25;

interface UserAssignedPinsTabProps {
  user: User;
}

export function UserAssignedPinsTab({ user }: UserAssignedPinsTabProps) {
  const router = useRouter();
  const columns = usePinTableColumns();
  const [page, setPage] = useState(0);

  const {
    data: response,
    isLoading,
    error,
  } = useUserAssignedPins(user.id, page, PAGE_SIZE);

  const pins = response?.data ?? [];
  const totalCount = response?.meta?.totalCount ?? 0;

  const handleRowClick = useCallback(
    (pin: Pin) => {
      router.push(`/pins/${pin.id}`);
    },
    [router],
  );

  return (
    <DataTable
      data={pins}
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
