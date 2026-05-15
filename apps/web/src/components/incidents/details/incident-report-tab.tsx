"use client";

import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { Button } from "@/components/ui/button";
import { formatDateAtTime, getFullName } from "@/lib/utils";
import type { IncidentReport } from "@pin/contracts/entities";
import { ChevronRight, FileText, Plus } from "lucide-react";
import { useRouter } from "next/navigation";

interface IncidentReportTabProps {
  incidentId: string;
  reports: IncidentReport[];
}

const STRUCTURED_FIELDS = [
  "incidentDetails",
  "timeOfIncident",
  "cctvFootageBookmarked",
  "partiesNotified",
  "lawEnforcementNeeded",
  "trespassNoticeIssued",
  "vehicleDescription",
  "vehicleState",
  "vehiclePlateNumber",
  "propertyDamageItems",
  "propertyDamageValue",
  "transportedToHospital",
  "signedRMA",
  "officerName",
  "officerBadgeNumber",
] as const;

function getReportSummary(report: IncidentReport): {
  narrative: string | null;
  filledCount: number;
  totalCount: number;
} {
  const totalCount = STRUCTURED_FIELDS.length + 1;
  let filledCount = 0;

  for (const key of STRUCTURED_FIELDS) {
    const val = report[key];
    if (val !== null && val !== undefined && val !== "" && val !== false) {
      filledCount++;
    }
  }

  if (report.persons?.length > 0) filledCount++;

  return {
    narrative: report.incidentDetails?.trim() || null,
    filledCount,
    totalCount,
  };
}

function ReportCard({
  report,
  onPress,
}: {
  report: IncidentReport;
  onPress: () => void;
}) {
  const { narrative, filledCount, totalCount } = getReportSummary(report);
  const creatorName = report.createdBy
    ? getFullName(report.createdBy)
    : "Unknown";

  return (
    <button
      type="button"
      onClick={onPress}
      className="w-full text-left bg-surface rounded-xl border border-border p-4 hover:border-border hover:shadow-sm transition-all"
    >
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm font-semibold text-foreground">
          Report #{report.reportNumber}
        </span>
        <ChevronRight className="w-4 h-4 text-muted-foreground/70" />
      </div>
      <p className="text-xs text-muted-foreground mb-3">
        {formatDateAtTime(report.createdAt)}
      </p>
      <div className="flex items-center gap-2 mb-2">
        <UserAvatar user={report.createdBy} size={20} />
        <span className="text-xs text-muted-foreground">{creatorName}</span>
      </div>
      {narrative && (
        <p className="text-sm text-muted-foreground line-clamp-2 mt-2">
          {narrative}
        </p>
      )}
      <p className="text-xs text-muted-foreground/70 mt-2">
        {filledCount} of {totalCount} fields filled
      </p>
    </button>
  );
}

export function IncidentReportTab({
  incidentId,
  reports,
}: IncidentReportTabProps) {
  const router = useRouter();

  const handleAddReport = () => {
    router.push(`/incidents/${incidentId}/reports/new`);
  };

  const handleViewReport = (report: IncidentReport) => {
    router.push(`/incidents/${incidentId}/reports/${report.id}`);
  };

  if (reports.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <FileText className="h-8 w-8 text-muted-foreground/70" />
        </div>
        <p className="text-lg font-medium text-foreground mb-1">
          No Reports Yet
        </p>
        <p className="text-sm text-muted-foreground mb-4">
          No reports have been created for this incident.
        </p>
        <Button onClick={handleAddReport}>
          <Plus className="w-4 h-4 mr-1" />
          Add Report
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">
          {reports.length} {reports.length === 1 ? "Report" : "Reports"}
        </span>
        <Button size="sm" variant="outline" onClick={handleAddReport}>
          <Plus className="w-4 h-4 mr-1" />
          Add Report
        </Button>
      </div>
      {reports.map((report) => (
        <ReportCard
          key={report.id}
          report={report}
          onPress={() => handleViewReport(report)}
        />
      ))}
    </div>
  );
}
