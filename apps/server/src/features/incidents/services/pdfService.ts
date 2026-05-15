import { getTenant } from "@/lib/tenantContext";
import { renderToBuffer } from "@react-pdf/renderer";
import React from "react";
import { IncidentReportDocument } from "../templates/incident-report";
import type { IncidentPdfData } from "../templates/types";
import { getIncidentDetails, getIncidentLogs } from "./crud";

export async function generateIncidentPdf(incidentId: string) {
  const incident = await getIncidentDetails(incidentId);
  const logs = await getIncidentLogs(incidentId);
  const tenant = getTenant();

  const pdfData: IncidentPdfData = {
    tenant: { name: tenant.name, logoUrl: tenant.logoUrl ?? null },
    incident,
    logs: logs.map((l) => ({
      id: l.id,
      createdAt: l.createdAt,
      action: l.action,
      isSystemAction: l.isSystemAction,
      performedBy: l.performedBy,
      oldStatus: l.oldStatus,
      newStatus: l.newStatus,
      metadata: l.metadata,
    })),
    generatedAt: new Date(),
  };

  const pdfBuffer = await renderToBuffer(
    React.createElement(IncidentReportDocument, { data: pdfData }) as any,
  );

  return { buffer: pdfBuffer, caseId: incident.caseId };
}
