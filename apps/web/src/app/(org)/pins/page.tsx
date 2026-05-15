import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { PinsTab } from "@/components/pins/pins-tab";
import { AdminActionLink } from "@/components/shared/admin-action-link";

export default function PinsPage() {
  return (
    <PageShell>
      <PageHeader>
        <h1 className="text-lg font-semibold tracking-tight text-heading">
          Pins
        </h1>
        <AdminActionLink
          href="/pins/new"
          label="Create Pin"
          color="blue"
          permission="pins.write"
        />
      </PageHeader>
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <PinsTab />
        </div>
      </div>
    </PageShell>
  );
}
