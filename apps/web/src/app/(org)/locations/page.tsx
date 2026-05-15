import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { LocationsTab } from "@/components/locations/locations-tab";

export default function LocationsPage() {
  return (
    <PageShell>
      <PageHeader>
        <h1 className="text-lg font-semibold tracking-tight text-heading">
          Locations
        </h1>
      </PageHeader>
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <LocationsTab />
        </div>
      </div>
    </PageShell>
  );
}
