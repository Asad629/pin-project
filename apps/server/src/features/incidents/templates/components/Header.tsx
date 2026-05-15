import { Header as SharedHeader } from "@/templates/shared/Header";

interface HeaderProps {
  tenantName: string;
  tenantLogoUrl: string | null;
  caseId: string;
}

export function Header({ tenantName, tenantLogoUrl, caseId }: HeaderProps) {
  return (
    <SharedHeader
      tenantName={tenantName}
      tenantLogoUrl={tenantLogoUrl}
      reportTitle="Incident Report"
      referenceLabel="Case ID"
      referenceValue={caseId}
    />
  );
}
