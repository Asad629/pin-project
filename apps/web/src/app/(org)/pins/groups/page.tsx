import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { PinGroupsList } from "@/components/pins/pin-groups-list";

export default function PinGroupsPage() {
  return (
    <PageShell>
      <PageHeader>
        <h1 className="text-lg font-semibold tracking-tight text-heading">
          Pin Groups
        </h1>
      </PageHeader>
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <PinGroupsList />
        </div>
      </div>
    </PageShell>
  );
}
