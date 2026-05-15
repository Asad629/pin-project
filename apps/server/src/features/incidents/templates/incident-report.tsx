import { Document, Page } from "@react-pdf/renderer";
import { ActivityLog } from "./components/ActivityLog";
import { CompletionSection } from "./components/CompletionSection";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { IncidentSummary } from "./components/IncidentSummary";
import { ReportSection } from "./components/ReportSection";
import { StatusTimeline } from "./components/StatusTimeline";
import { s } from "./components/styles";
import type { IncidentPdfData } from "./types";

interface IncidentReportDocumentProps {
  data: IncidentPdfData;
}

export function IncidentReportDocument({ data }: IncidentReportDocumentProps) {
  const { tenant, incident, logs, generatedAt } = data;

  return (
    <Document
      title={`Incident Report - ${incident.caseId}`}
      author={tenant.name}
      subject={`Incident: ${incident.title}`}
    >
      <Page size="A4" style={s.page}>
        <Header
          tenantName={tenant.name}
          tenantLogoUrl={tenant.logoUrl}
          caseId={incident.caseId}
        />

        <IncidentSummary incident={incident} />

        <StatusTimeline incident={incident} />

        {incident.completion && (
          <CompletionSection completion={incident.completion} />
        )}

        {incident.reports.map((report) => (
          <ReportSection key={report.id} report={report} />
        ))}

        <ActivityLog logs={logs} />

        <Footer tenantName={tenant.name} generatedAt={generatedAt} />
      </Page>
    </Document>
  );
}
