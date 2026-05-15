import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { AdminActionLink } from "@/components/shared/admin-action-link";
import { TeamsTab } from "@/components/teams/teams-tab";

export default function TeamsPage() {
  return (
    <PageShell>
      <PageHeader>
        <h1 className="text-lg font-semibold tracking-tight text-heading">
          Teams
        </h1>
        <AdminActionLink
          href="/teams/new"
          label="Add Team"
          color="blue"
          permission="departments.write"
        />
      </PageHeader>
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <TeamsTab />
        </div>
      </div>
    </PageShell>
  );
}
