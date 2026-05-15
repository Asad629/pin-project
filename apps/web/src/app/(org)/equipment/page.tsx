import { EquipmentListTab } from "@/components/equipment/equipment-list-tab";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { AdminActionLink } from "@/components/shared/admin-action-link";

export default function EquipmentPage() {
  return (
    <PageShell>
      <PageHeader>
        <h1 className="text-lg font-semibold tracking-tight text-heading">
          Equipment
        </h1>
        <AdminActionLink
          href="/equipment/new"
          label="Add Equipment"
          color="orange"
          permission="equipment.write"
        />
      </PageHeader>
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <EquipmentListTab />
        </div>
      </div>
    </PageShell>
  );
}
