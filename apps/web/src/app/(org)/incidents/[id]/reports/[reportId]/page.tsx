"use client";

import { SectionHeader } from "@/components/incidents/details/report-form";
import { useIncidentReport } from "@/components/incidents/hooks/use-incident-reports";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { SidebarInset } from "@/components/ui/sidebar";
import { Spinner } from "@/components/ui/spinner";
import { formatDateAtTime, getFullName } from "@/lib/utils";
import type { IncidentReportPersonRole } from "@pin/contracts/incidents";
import { ArrowLeft, Pencil } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use } from "react";

const ROLE_LABELS: Record<IncidentReportPersonRole, string> = {
  REPORTER: "Reporter",
  INJURED_PARTY: "Injured Party",
  WITNESS: "Witness",
  SUSPECT: "Suspect",
  OTHER: "Other",
};

function Field({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  return (
    <div className="mb-3">
      <div className="text-xs font-medium text-muted-foreground mb-1">
        {label}
      </div>
      <div className="text-sm text-foreground">
        {value || (
          <span className="text-muted-foreground/70 italic">Not provided</span>
        )}
      </div>
    </div>
  );
}

function BoolField({ label, value }: { label: string; value: boolean }) {
  return <Field label={label} value={value ? "Yes" : "No"} />;
}

export default function ViewReportPage({
  params,
}: {
  params: Promise<{ id: string; reportId: string }>;
}) {
  const { id, reportId } = use(params);
  const router = useRouter();

  const { incident, report, isLoading } = useIncidentReport(id, reportId);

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

  const creatorName = report.createdBy
    ? getFullName(report.createdBy)
    : "Unknown";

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
              <BreadcrumbPage>Report #{report.reportNumber}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </PageHeader>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-2xl mx-auto">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push(`/incidents/${id}?tab=report`)}
            className="mb-4 -ml-2"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Reports
          </Button>
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-lg font-semibold tracking-tight text-heading">
              Report #{report.reportNumber}
            </h1>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                router.push(`/incidents/${id}/reports/${reportId}/edit`)
              }
            >
              <Pencil className="w-4 h-4 mr-1" />
              Edit
            </Button>
          </div>

          <div className="bg-surface rounded-lg border p-6 space-y-1">
            <SectionHeader title="Incident Details" />
            <Field label="Incident Details" value={report.incidentDetails} />
            <Field
              label="Time of Incident"
              value={
                report.timeOfIncident
                  ? formatDateAtTime(report.timeOfIncident)
                  : null
              }
            />

            <SectionHeader title="Persons Involved" />
            {!report.persons || report.persons.length === 0 ? (
              <div className="text-sm text-muted-foreground/70 italic mb-3">
                None added
              </div>
            ) : (
              <div className="space-y-3">
                {report.persons.map((person, index) => (
                  <div
                    key={person.id}
                    className="p-3 bg-muted/50 rounded-lg border border-border"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-medium text-muted-foreground">
                        #{index + 1}
                      </span>
                      <span className="text-xs font-medium bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                        {ROLE_LABELS[person.role]}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div>
                        <span className="text-xs text-muted-foreground">
                          Name:
                        </span>{" "}
                        <span className="text-sm text-foreground">
                          {person.name}
                        </span>
                      </div>
                      {person.phone && (
                        <div>
                          <span className="text-xs text-muted-foreground">
                            Phone:
                          </span>{" "}
                          <span className="text-sm text-foreground">
                            {person.phone}
                          </span>
                        </div>
                      )}
                      {person.email && (
                        <div>
                          <span className="text-xs text-muted-foreground">
                            Email:
                          </span>{" "}
                          <span className="text-sm text-foreground">
                            {person.email}
                          </span>
                        </div>
                      )}
                      {person.otherInformation && (
                        <div>
                          <span className="text-xs text-muted-foreground">
                            Other Info:
                          </span>{" "}
                          <span className="text-sm text-foreground">
                            {person.otherInformation}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <SectionHeader title="Evidence & Response" />
            <BoolField
              label="CCTV Footage Bookmarked"
              value={report.cctvFootageBookmarked}
            />
            <Field label="Parties Notified" value={report.partiesNotified} />
            <BoolField
              label="Law Enforcement Needed"
              value={report.lawEnforcementNeeded}
            />
            <BoolField
              label="Trespass Notice Issued"
              value={report.trespassNoticeIssued}
            />

            <SectionHeader title="Vehicle Information" />
            <Field
              label="Vehicle Description"
              value={report.vehicleDescription}
            />
            <Field
              label="Vehicle State / Province"
              value={report.vehicleState}
            />
            <Field
              label="License Plate Number"
              value={report.vehiclePlateNumber}
            />

            <SectionHeader title="Property Damage" />
            <Field label="Items Damaged" value={report.propertyDamageItems} />
            <Field label="Estimated Value" value={report.propertyDamageValue} />

            <SectionHeader title="Medical Response" />
            <BoolField
              label="Transported to Hospital"
              value={report.transportedToHospital}
            />
            <BoolField label="Signed RMA" value={report.signedRMA} />

            <SectionHeader title="Reporting Officer" />
            <Field label="Officer Name" value={report.officerName} />
            <Field label="Badge Number" value={report.officerBadgeNumber} />
          </div>

          <div className="bg-surface rounded-lg border p-6 mt-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Created by
              </span>
              <div className="flex items-center gap-2">
                <UserAvatar user={report.createdBy} size={28} />
                <span className="text-sm text-foreground">{creatorName}</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Date
              </span>
              <span className="text-sm text-foreground">
                {formatDateAtTime(report.createdAt)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
