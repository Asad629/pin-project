"use client";

import { InventoryLogsTab } from "@/components/inventory/details/inventory-logs-tab";
import { useInventoryDetails } from "@/components/inventory/hooks/use-inventory-details";
import {
  INVENTORY_LOGS_PAGE_SIZE,
  useInventoryLogs,
} from "@/components/inventory/hooks/use-inventory-logs";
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

export default function InventoryLogsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [page, setPage] = useState(0);
  const { inventory } = useInventoryDetails(id);
  const { inventoryLogs, totalCount, isLoading, isFetching, error } =
    useInventoryLogs(id, page);

  return (
    <PageShell>
      <PageHeader>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/inventory">Inventory</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {inventory && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href={`/inventory/${id}`}>{inventory.name}</Link>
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
          <InventoryLogsTab
            logs={inventoryLogs}
            totalCount={totalCount}
            pageSize={INVENTORY_LOGS_PAGE_SIZE}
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
