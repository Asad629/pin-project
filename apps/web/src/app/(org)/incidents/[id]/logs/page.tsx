"use client";

import { IncidentLogsTab } from "@/components/incidents/details/incident-logs-tab";
import { useIncidentDetails } from "@/components/incidents/hooks/use-incident-details";
import {
  INCIDENT_LOGS_PAGE_SIZE,
  useIncidentLogs,
} from "@/components/incidents/hooks/use-incident-logs";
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
import { Shield } from "lucide-react";
import Link from "next/link";
import { use, useState } from "react";

export default function IncidentLogsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [page, setPage] = useState(0);
  const { incident } = useIncidentDetails(id);
  const { incidentLogs, totalCount, isLoading, isFetching, error } =
    useIncidentLogs(id, page);

  return (
    <PageShell>
      <PageHeader>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/incidents">Incidents</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {incident && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link
                      href={`/incidents/${id}`}
                      className="flex items-center gap-1.5"
                    >
                      <Shield className="w-3.5 h-3.5 text-red-600" />
                      {incident.title}
                    </Link>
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
          <IncidentLogsTab
            logs={incidentLogs}
            totalCount={totalCount}
            pageSize={INCIDENT_LOGS_PAGE_SIZE}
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
