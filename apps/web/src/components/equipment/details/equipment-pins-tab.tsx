"use client";

import {
  EQUIPMENT_PINS_PAGE_SIZE,
  useEquipmentPins,
} from "@/components/equipment/hooks/use-equipment-pins";
import { DataTable } from "@/components/shared/tables/data-table";
import { usePinTableColumns } from "@/components/shared/tables/use-pin-table-columns";
import { Switch } from "@/components/ui/switch";
import type { Pin } from "@pin/contracts/entities";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

interface EquipmentPinsTabProps {
  equipmentId: string;
}

export function EquipmentPinsTab({ equipmentId }: EquipmentPinsTabProps) {
  const router = useRouter();
  const columns = usePinTableColumns();
  const [showCompleted, setShowCompleted] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);

  const { data, isLoading, error } = useEquipmentPins(
    equipmentId,
    showCompleted,
    currentPage,
  );

  const pins = data?.data ?? [];
  const totalCount = data?.meta?.totalCount ?? 0;

  const handleRowClick = useCallback(
    (pin: Pin) => {
      router.push(`/pins/${pin.id}`);
    },
    [router],
  );

  const handleShowCompletedChange = useCallback((checked: boolean) => {
    setShowCompleted(checked);
    setCurrentPage(0);
  }, []);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-end px-1">
        <div className="flex items-center gap-2">
          <label
            htmlFor="show-completed-equipment-pins"
            className="text-sm text-muted-foreground"
          >
            Show Completed
          </label>
          <Switch
            id="show-completed-equipment-pins"
            checked={showCompleted}
            onCheckedChange={handleShowCompletedChange}
          />
        </div>
      </div>
      <DataTable
        data={pins}
        columns={columns}
        hideHeader
        isLoading={isLoading}
        error={error instanceof Error ? error.message : undefined}
        showActions={false}
        onRowClick={handleRowClick}
        totalCount={totalCount}
        pageSize={EQUIPMENT_PINS_PAGE_SIZE}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}
