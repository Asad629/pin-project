import { Footer } from "@/templates/shared/Footer";
import { Header } from "@/templates/shared/Header";
import { Document, Page } from "@react-pdf/renderer";
import { ActivityLog } from "./components/ActivityLog";
import { ChecklistSection } from "./components/ChecklistSection";
import { CompletionSection } from "./components/CompletionSection";
import { FormFieldsSection } from "./components/FormFieldsSection";
import { PinSummary } from "./components/PinSummary";
import { s } from "./components/styles";
import type { PinPdfData } from "./types";

interface PinReportDocumentProps {
  data: PinPdfData;
}

export function PinReportDocument({ data }: PinReportDocumentProps) {
  const { tenant, pin, logs, generatedAt } = data;

  return (
    <Document
      title={`Pin Report - ${pin.title}`}
      author={tenant.name}
      subject={`Pin: ${pin.title}`}
    >
      <Page size="A4" style={s.page}>
        <Header
          tenantName={tenant.name}
          tenantLogoUrl={tenant.logoUrl}
          reportTitle="Pin Report"
          referenceLabel="Pin ID"
          referenceValue={pin.id}
        />

        <PinSummary pin={pin} />

        {pin.checklistItems.length > 0 && (
          <ChecklistSection items={pin.checklistItems} />
        )}

        {pin.formFields.length > 0 && (
          <FormFieldsSection fields={pin.formFields} />
        )}

        {pin.completion && <CompletionSection completion={pin.completion} />}

        <ActivityLog logs={logs} />

        <Footer tenantName={tenant.name} generatedAt={generatedAt} />
      </Page>
    </Document>
  );
}
