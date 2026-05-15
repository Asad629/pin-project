"use client";

import { useLocationPins } from "@/components/locations/hooks/use-locations";
import { DataTable } from "@/components/shared/tables/data-table";
import { usePinTableColumns } from "@/components/shared/tables/use-pin-table-columns";
import { Switch } from "@/components/ui/switch";
import type { LocationData, Pin } from "@pin/contracts/entities";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

const PAGE_SIZE = 25;

interface LocationPinsTabProps {
  location: LocationData;
}

export function LocationPinsTab({ location }: LocationPinsTabProps) {
  const router = useRouter();
  const [showCompleted, setShowCompleted] = useState(false);
  const [page, setPage] = useState(0);
  const columns = usePinTableColumns({ showLocation: false });

  const {
    data: response,
    isLoading,
    error,
  } = useLocationPins(location.id, showCompleted, page, PAGE_SIZE);

  const pins = response?.data ?? [];
  const totalCount = response?.meta?.totalCount ?? 0;

  const handleRowClick = useCallback(
    (pin: Pin) => {
      router.push(`/pins/${pin.id}`);
    },
    [router],
  );

  const handleToggleCompleted = (checked: boolean) => {
    setShowCompleted(checked);
    setPage(0);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-end px-1">
        <div className="flex items-center gap-2">
          <label
            htmlFor="show-completed-location-pins"
            className="text-sm text-muted-foreground"
          >
            Show Completed
          </label>
          <Switch
            id="show-completed-location-pins"
            checked={showCompleted}
            onCheckedChange={handleToggleCompleted}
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
        pageSize={PAGE_SIZE}
        currentPage={page}
        onPageChange={setPage}
      />
    </div>
  );
}
