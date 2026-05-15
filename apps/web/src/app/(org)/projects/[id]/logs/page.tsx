"use client";

import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { useProjectDetails, useProjectLogs } from "@/components/projects/hooks";
import { ProjectLogsTab } from "@/components/projects/project-logs-tab";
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

const PROJECT_LOGS_PAGE_SIZE = 25;

export default function ProjectLogsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [page, setPage] = useState(0);
  const { data: project } = useProjectDetails(id);
  const {
    data: logsResponse,
    isLoading,
    isFetching,
    error,
  } = useProjectLogs(id, page, PROJECT_LOGS_PAGE_SIZE);

  return (
    <PageShell>
      <PageHeader>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/projects">Projects</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {project ? (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href={`/projects/${id}`}>{project.title}</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
              </>
            ) : null}
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Logs</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </PageHeader>

      <div className="overflow-y-auto flex-1 p-4 pt-6 pb-16">
        <div className="max-w-6xl mx-auto">
          <ProjectLogsTab
            logs={logsResponse?.data ?? []}
            totalCount={logsResponse?.meta.totalCount ?? 0}
            pageSize={PROJECT_LOGS_PAGE_SIZE}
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
