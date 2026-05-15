import { InventoryListTab } from "@/components/inventory/inventory-list-tab";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { AdminActionLink } from "@/components/shared/admin-action-link";

export default function InventoryPage() {
  return (
    <PageShell>
      <PageHeader>
        <h1 className="text-lg font-semibold tracking-tight text-heading">
          Inventory
        </h1>
        <AdminActionLink
          href="/inventory/new"
          label="Add Inventory"
          color="green"
          permission="inventory.write"
        />
      </PageHeader>
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <InventoryListTab />
        </div>
      </div>
    </PageShell>
  );
}
