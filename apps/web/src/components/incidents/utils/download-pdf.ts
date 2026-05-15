import { downloadPdf } from "@/lib/utils";

export function downloadIncidentPdf(
  incidentId: string,
  caseId: string,
): Promise<void> {
  return downloadPdf(`/incidents/${incidentId}/pdf`, `incident-${caseId}.pdf`);
}
