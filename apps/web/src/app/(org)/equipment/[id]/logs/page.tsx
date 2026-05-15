"use client";

import { EquipmentLogsTab } from "@/components/equipment/details/equipment-logs-tab";
import { useEquipmentDetails } from "@/components/equipment/hooks/use-equipment-details";
import {
  EQUIPMENT_LOGS_PAGE_SIZE,
  useEquipmentLogs,
} from "@/components/equipment/hooks/use-equipment-logs";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import Link from "next/link";
import { use, useState } from "react";

export default function EquipmentLogsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [page, setPage] = useState(0);
  const { equipment } = useEquipmentDetails(id);
  const { equipmentLogs, totalCount, isLoading, isFetching, error } =
    useEquipmentLogs(id, page);

  return (
    <PageShell>
      <PageHeader>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/equipment">Equipment</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {equipment && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href={`/equipment/${id}`}>{equipment.name}</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
              </>
            )}
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Logs</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </PageHeader>

      <div className="overflow-y-auto flex-1 p-4 pt-6 pb-16">
        <div className="max-w-6xl mx-auto">
          <EquipmentLogsTab
            logs={equipmentLogs}
            totalCount={totalCount}
            pageSize={EQUIPMENT_LOGS_PAGE_SIZE}
            currentPage={page}
            onPageChange={setPage}
            isLoading={isLoading}
            isFetching={isFetching}
            error={error instanceof Error ? error.message : undefined}
          />
        </div>
      </div>
    </PageShell>
  );
}
