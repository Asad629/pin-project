import { getTenant } from "@/lib/tenantContext";
import type { RequestContext } from "@/middleware/withAuth";
import { renderToBuffer } from "@react-pdf/renderer";
import React from "react";
import { PinReportDocument } from "../templates/pin-report";
import type { PinPdfData } from "../templates/types";
import { getPinDetails, getPinLogs } from "./details";

export async function generatePinPdf(pinId: string, ctx: RequestContext) {
  const pin = await getPinDetails(pinId, ctx);
  const logs = await getPinLogs(pinId);
  const tenant = getTenant();

  const pdfData: PinPdfData = {
    tenant: { name: tenant.name, logoUrl: tenant.logoUrl ?? null },
    pin,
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
    React.createElement(PinReportDocument, { data: pdfData }) as any,
  );

  return { buffer: pdfBuffer, title: pin.title };
}
