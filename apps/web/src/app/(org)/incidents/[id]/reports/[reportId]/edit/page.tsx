"use client";

import { ReportForm } from "@/components/incidents/details/report-form";
import {
  useIncidentReport,
  useIncidentReports,
} from "@/components/incidents/hooks/use-incident-reports";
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
import { SidebarInset } from "@/components/ui/sidebar";
import { Spinner } from "@/components/ui/spinner";
import { useAlert } from "@/hooks/use-alert";
import type { CreateIncidentReportRequest } from "@pin/contracts/incidents";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use } from "react";

export default function EditReportPage({
  params,
}: {
  params: Promise<{ id: string; reportId: string }>;
}) {
  const { id, reportId } = use(params);
  const router = useRouter();
  const { showAlert } = useAlert();

  const { incident, report, isLoading } = useIncidentReport(id, reportId);
  const { updateReportItem, isUpdatingReportItem } = useIncidentReports(id);

  const handleSubmit = async (data: CreateIncidentReportRequest) => {
    await updateReportItem({ incidentId: id, reportId, data });
    showAlert("Report updated");
    router.push(`/incidents/${id}/reports/${reportId}`);
  };

  const handleCancel = () => {
    router.push(`/incidents/${id}/reports/${reportId}`);
  };

  if (isLoading) {
    return (
      <SidebarInset className="flex flex-col h-screen overflow-hidden bg-muted/50">
        <div className="flex items-center justify-center h-full">
          <Spinner className="h-8 w-8" />
        </div>
      </SidebarInset>
    );
  }

  if (!report) {
    return (
      <SidebarInset className="flex flex-col h-screen overflow-hidden bg-muted/50">
        <div className="flex items-center justify-center h-full">
          <p className="text-destructive">Report not found</p>
        </div>
      </SidebarInset>
    );
  }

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
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href={`/incidents/${id}`}>
                  {incident?.title ?? "Incident"}
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href={`/incidents/${id}/reports/${reportId}`}>
                  Report #{report.reportNumber}
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Edit</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </PageHeader>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-2xl mx-auto">
          <div className="mb-6">
            <h1 className="text-lg font-semibold tracking-tight text-heading">
              Edit Report #{report.reportNumber}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Update the incident report details.
            </p>
          </div>

          <ReportForm
            initialData={report}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isLoading={isUpdatingReportItem}
            submitLabel="Save Changes"
          />
        </div>
      </div>
    </PageShell>
  );
}
