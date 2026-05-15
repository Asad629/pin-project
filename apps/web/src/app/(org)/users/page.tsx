import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { AdminActionLink } from "@/components/shared/admin-action-link";
import { UsersTab } from "@/components/users/users-tab";

export default function UsersPage() {
  return (
    <PageShell>
      <PageHeader>
        <h1 className="text-lg font-semibold tracking-tight text-heading">
          Users
        </h1>
        <AdminActionLink href="/users/new" label="Add User" color="blue" />
      </PageHeader>
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <UsersTab />
        </div>
      </div>
    </PageShell>
  );
}
