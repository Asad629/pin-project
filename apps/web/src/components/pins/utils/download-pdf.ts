import { downloadPdf } from "@/lib/utils";

export function downloadPinPdf(pinId: string, pinTitle: string): Promise<void> {
  const filename = `pin-${pinTitle.replace(/[^a-zA-Z0-9-_ ]/g, "")}.pdf`;
  return downloadPdf(`/pins/${pinId}/pdf`, filename);
}
