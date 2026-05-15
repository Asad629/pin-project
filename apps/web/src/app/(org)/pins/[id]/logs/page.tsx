"use client";

import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { usePinDetails } from "@/components/pins/hooks/use-pin-details";
import {
  PIN_LOGS_PAGE_SIZE,
  usePinLogs,
} from "@/components/pins/hooks/use-pin-logs";
import { PinLogsTab } from "@/components/pins/logs/pin-logs-tab";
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

export default function PinLogsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [page, setPage] = useState(0);
  const { pin } = usePinDetails(id);
  const { pinLogs, totalCount, isLoading, isFetching, error } = usePinLogs(
    id,
    page,
  );

  return (
    <PageShell>
      <PageHeader>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/pins">Pins</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {pin && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href={`/pins/${id}`}>{pin.title}</Link>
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
          <PinLogsTab
            logs={pinLogs}
            totalCount={totalCount}
            pageSize={PIN_LOGS_PAGE_SIZE}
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
