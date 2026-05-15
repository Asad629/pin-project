import { IncidentsTab } from "@/components/incidents/incidents-tab";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { AdminActionLink } from "@/components/shared/admin-action-link";

export default function IncidentsPage() {
  return (
    <PageShell>
      <PageHeader>
        <h1 className="text-lg font-semibold tracking-tight text-heading">
          Incidents
        </h1>
        <AdminActionLink
          href="/incidents/new"
          label="Create Incident"
          color="red"
          permission="incidents.write"
        />
      </PageHeader>
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <IncidentsTab />
        </div>
      </div>
    </PageShell>
  );
}
